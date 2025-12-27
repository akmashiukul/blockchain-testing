for count in 20 50 100 200; do
    echo "=== TESTING VERIFY USER: $count LOOPS ==="
    total_time=0
    
    for ((i=1; i<=count; i++)); do
        req_time=$(curl -X POST -H "Content-Type: application/json" \
        -d "{\"targetUserAddress\": \"$IMPORTER_ADDR\"}" \
        -o /dev/null -s -w "%{time_total}" \
        http://localhost:3000/verify)

        echo "Req $i: ${req_time}s"
        total_time=$(awk "BEGIN {print $total_time + $req_time}")
    done

    avg_time=$(awk "BEGIN {print $total_time / $count}")
    echo ">>> BATCH $count COMPLETED. AVG: ${avg_time}s"
    echo ""
done