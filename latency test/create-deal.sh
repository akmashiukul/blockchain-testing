# --- 1. HARDCODED ADDRESSES ---
IMPORTER_ADDR="0xCA678b68CbFD75B4E2Ff67d6Bc3aee27A4E5AA0d"
EXPORTER_ADDR="0x2813593f3F94D848aDfF74bAfE6d1002A724515E"

# --- 2. START TEST ---
for count in 50 100 200; do
    echo "=== TESTING CREATE DEAL: $count LOOPS ==="
    total_time=0
    
    for ((i=1; i<=count; i++)); do
        # 1. Capture output to see if it's actually working
        # Note: Added 'importerAddress' and 'exporterAddress' into the JSON body
        response=$(curl -s -w "\n%{time_total}" -X POST -H "Content-Type: application/json" \
        -d "{\"importerAddress\": \"$IMPORTER_ADDR\", \"exporterAddress\": \"$EXPORTER_ADDR\", \"goods\": \"Goods_$i\", \"amount\": 100}" \
        http://localhost:3000/create-deal)

        # Extract time (the last line of the output)
        req_time=$(echo "$response" | tail -n1)
        
        # Check for errors in the response body (looking for "error" or "Failed")
        if [[ "$response" == *"error"* || "$response" == *"Failed"* ]]; then
             echo "Req $i: FAILED (Check Server Log)"
        else
             echo "Req $i: ${req_time}s"
             # Add to total time
             total_time=$(awk "BEGIN {print $total_time + $req_time}")
        fi

        # SAFETY DELAY: Keeps Ganache from crashing
        sleep 2
    done

    # Calculate Average
    avg_time=$(awk "BEGIN {print $total_time / $count}")
    echo ">>> BATCH $count COMPLETED. AVG: ${avg_time}s"
    echo ""
done