# Target 2035 Header Artwork

Source: user-supplied workspace file `target-2035.svg`.
Rebuild: `python3 scripts/build-target-nav.py /path/to/target-2035.svg`.

The original globe clipping path, colored geometry, TARGET lettering and 2035
lettering are preserved. The globe is 82.25% taller than the lettering (two successive 35% increases), vertically
centered in one row, and the whole row widened 15%. Background remains transparent.
Original word colors (#023560 and #0484a7) are unchanged in both themes and on hover.
CSS keeps lettering at the navigation font's cap height, with a .75em fallback;
the entire image is 1.8225 times that height to accommodate the larger globe.
