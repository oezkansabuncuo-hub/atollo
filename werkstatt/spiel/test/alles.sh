#!/bin/bash
# Alle Prüfungen nacheinander. Ergebnis je Prüfung: letzte Zeilen und Rückgabewert
cd /home/claude/g; for t in "$@"; do s=$(date +%s); timeout 900 node test/$t > /tmp/t_$$.log 2>&1; r=$?; echo "=== $t  Rückgabe $r  $(( $(date +%s)-s )) s"; grep -E "FEHLT|FEHLER|Fehler:|fehlen|ok,|gleich" /tmp/t_$$.log | tail -7 | cut -c1-220; done
