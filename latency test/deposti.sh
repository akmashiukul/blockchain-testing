# --- CONFIGURATION ---
IMPORTER_ADDR="0xCA678b68CbFD75B4E2Ff67d6Bc3aee27A4E5AA0d"
EXPORTER_ADDR="0x2813593f3F94D848aDfF74bAfE6d1002A724515E"
DEAL_ID=1

for count in 50 100 200; do
    echo "=== TESTING DEPOSIT (ESCROW): $count LOOPS ==="
    total_time=0
    
    for ((i=1; i<=count; i++)); do
        # We send a tiny amount (0.001) to save gas/funds during test
        response=$(curl -s -w "\n%{time_total}" -X POST -H "Content-Type: application/json" \
        -d "{\"dealId\": $DEAL_ID, \"importerAddress\": \"$IMPORTER_ADDR\", \"payeeAddress\": \"$EXPORTER_ADDR\", \"amountETH\": \"0.001\"}" \
        http://localhost:3000/deposit)

        req_time=$(echo "$response" | tail -n1)
        
        if [[ "$response" == *"error"* || "$response" == *"Failed"* ]]; then
             echo "Req $i: FAILED"
        else
             echo "Req $i: ${req_time}s"
             total_time=$(awk "BEGIN {print $total_time + $req_time}")
        fi

        sleep 2
    done

    avg_time=$(awk "BEGIN {print $total_time / $count}")
    echo ">>> BATCH $count COMPLETED. AVG: ${avg_time}s"
    echo ""
done