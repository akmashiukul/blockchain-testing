# --- CONFIGURATION ---
EXPORTER_ADDR="0x2813593f3F94D848aDfF74bAfE6d1002A724515E"
DEAL_ID=1

for count in 50 100 200; do
    echo "=== TESTING APPROVE DEAL: $count LOOPS ==="
    total_time=0
    
    for ((i=1; i<=count; i++)); do
        # Capture output + time
        response=$(curl -s -w "\n%{time_total}" -X POST -H "Content-Type: application/json" \
        -d "{\"dealId\": $DEAL_ID, \"exporterAddress\": \"$EXPORTER_ADDR\"}" \
        http://localhost:3000/approve-deal)

        req_time=$(echo "$response" | tail -n1)
        
        # Check for errors
        if [[ "$response" == *"error"* || "$response" == *"Failed"* ]]; then
             echo "Req $i: FAILED (Check Server Log)"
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