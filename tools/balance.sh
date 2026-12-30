# Alle Bot-Partien parallel, in lesbarer Reihenfolge.
cd "$(dirname "$0")/.."; T=$(mktemp -d)
for s in passive blaster cannon laser sniper tesla; do node tools/bot.mjs $s 0 1 > $T/a_$s 2>&1 & done; wait
for m in 0 1 2; do for d in 0 1 2; do node tools/bot.mjs mix $m $d > $T/b_$m$d 2>&1 & done; wait; done
for m in 0 1 2; do for d in 1 2; do node tools/bot.mjs good $m $d > $T/c_$m$d 2>&1 & done; done; wait
cat $T/*; rm -r $T
