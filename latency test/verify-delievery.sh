# --- CONFIGURATION ---
DEAL_ID=1

for count in 50 100 200; do
    echo "=== TESTING VERIFY DELIVERY: $count LOOPS ==="
    total_time=0
    
    for ((i=1; i<=count; i++)); do
        response=$(curl -s -w "\n%{time_total}" -X POST -H "Content-Type: application/json" \
        -d "{\"dealId\": $DEAL_ID}" \
        http://localhost:3000/verify-delivery)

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