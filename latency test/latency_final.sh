#!/bin/bash

# --- CONFIGURATION ---
IMPORTER="0xCA678b68CbFD75B4E2Ff67d6Bc3aee27A4E5AA0d"
EXPORTER="0x2813593f3F94D848aDfF74bAfE6d1002A724515E"
DEAL_ID=1

echo "==================================================="
echo "   STARTING MASTER LATENCY TEST (50, 100, 200)     "
echo "==================================================="

# --- FUNCTION: Run Test ---
run_test() {
    ENDPOINT_NAME=$1
    ENDPOINT_URL=$2
    JSON_DATA=$3
    IS_READ_ONLY=$4

    echo ""
    echo "---------------------------------------------------"
    echo "Testing Endpoint: /$ENDPOINT_NAME"
    echo "---------------------------------------------------"

    for count in 50 100 200; do
        echo ">>> Batch Size: $count requests"
        total_time=0
        
        for ((i=1; i<=count; i++)); do
            # Dynamic Goods Name for Create Deal to avoid duplicates
            if [ "$ENDPOINT_NAME" == "create-deal" ]; then
                CURRENT_DATA=$(echo $JSON_DATA | sed "s/Dynamic_Goods/Goods_$i/")
            else
                CURRENT_DATA=$JSON_DATA
            fi

            # Execute Request
            # Note: capturing HTTP Code and Time
            response=$(curl -s -w "\n%{http_code}\n%{time_total}" -X POST -H "Content-Type: application/json" \
            -d "$CURRENT_DATA" \
            $ENDPOINT_URL)

            # Parse Output (Last line is time, second to last is status code)
            req_time=$(echo "$response" | tail -n1)
            status_code=$(echo "$response" | tail -n2 | head -n1)

            # Simple logging (Dots for progress to keep screen clean)
            if [ "$status_code" -eq 200 ] || [ "$status_code" -eq 201 ]; then
                 echo -n "." 
                 total_time=$(awk "BEGIN {print $total_time + $req_time}")
            else
                 echo -n "x" # x means failed/reverted (common for repeated approvals)
                 # We still count the time because the server DID respond
                 total_time=$(awk "BEGIN {print $total_time + $req_time}")
            fi
            
            # DELAY: 2s for Writes, 0.1s for Reads
            if [ "$IS_READ_ONLY" == "true" ]; then
                sleep 0.1
            else
                sleep 2
            fi
        done

        # Calculate Average
        avg_time=$(awk "BEGIN {print $total_time / $count}")
        echo ""
        echo ">>> Finished $count requests. AVG LATENCY: ${avg_time}s"
    done
}

# --- 1. TEST CHECK USER (Read-Only) ---
# Note: This is a GET request, handled differently in the function usually, 
# but for simplicity we test the Write endpoints mainly.
# Let's run the READ test manually here:
echo ""
echo "---------------------------------------------------"
echo "Testing Endpoint: /check-user (Read-Only)"
echo "---------------------------------------------------"
for count in 50 100 200; do
    echo ">>> Batch Size: $count"
    total_time=0
    for ((i=1; i<=count; i++)); do
        req_time=$(curl -o /dev/null -s -w "%{time_total}" http://localhost:3000/check-user/$IMPORTER)
        total_time=$(awk "BEGIN {print $total_time + $req_time}")
        echo -n "."
        sleep 0.1
    done
    avg_time=$(awk "BEGIN {print $total_time / $count}")
    echo -e "\n>>> AVG LATENCY: ${avg_time}s"
done


# --- 2. TEST CREATE DEAL (Write) ---
run_test "create-deal" "http://localhost:3000/create-deal" \
"{\"importerAddress\": \"$IMPORTER\", \"exporterAddress\": \"$EXPORTER\", \"goods\": \"Dynamic_Goods\", \"amount\": 100}" "false"

# --- 3. TEST APPROVE DEAL (Write) ---
# Note: Repeated approvals on same ID will revert (fail) but still measure latency
run_test "approve-deal" "http://localhost:3000/approve-deal" \
"{\"dealId\": $DEAL_ID, \"exporterAddress\": \"$EXPORTER\"}" "false"

# --- 4. TEST DEPOSIT (Write) ---
run_test "deposit" "http://localhost:3000/deposit" \
"{\"dealId\": $DEAL_ID, \"importerAddress\": \"$IMPORTER\", \"payeeAddress\": \"$EXPORTER\", \"amountETH\": \"0.001\"}" "false"

# --- 5. TEST VERIFY DELIVERY (Write) ---
run_test "verify-delivery" "http://localhost:3000/verify-delivery" \
"{\"dealId\": $DEAL_ID}" "false"

echo ""
echo "==================================================="
echo "             ALL TESTS COMPLETED                   "
echo "==================================================="