#!/usr/bin/env python3
"""Random clustered graphs with edge labels, for comparing dot layouts.

    python3 generate.py 42          print the graph of seed 42
    python3 generate.py 0 5000 DIR  write the graphs of seeds 0 to 4999 to DIR
"""

import random
import sys
from pathlib import Path

WORDS = (
    "the of label edge from into goes value returns calls when then data user "
    "state next with"
).split()


def generate(seed):
    r = random.Random(seed)
    nodes = r.randint(4, 14)
    clusters = r.randint(1, 3)
    # a cluster can be inside an earlier one
    parent = {
        c: (r.choice([None] + list(range(c))) if c and r.random() < 0.4 else None)
        for c in range(clusters)
    }
    # each node is in one of the clusters, or less often in none
    home = {i: r.choice([None] + list(range(clusters)) * 2) for i in range(nodes)}

    attrs = []
    if r.random() < 0.25:
        attrs.append("rankdir=LR")
    if r.random() < 0.4:
        attrs.append(f"ranksep={r.choice([0.05, 0.1, 0.2])}")
    lines = [f'digraph g{seed} {{ {" ".join(attrs)} node [shape=box]']

    for i in range(nodes):
        width = r.choice([None, None, r.uniform(0.75, 4)])
        lines.append(f"n{i}" + (f" [width={width:.2f}]" if width else ""))

    def body(c):
        out = [f'subgraph cluster_{c} {{ label="c{c}"']
        out += [f"n{i}" for i in range(nodes) if home[i] == c]
        out += [x for d in range(clusters) if parent[d] == c for x in body(d)]
        return out + ["}"]

    for c in range(clusters):
        if parent[c] is None:
            lines += body(c)

    for _ in range(r.randint(nodes, 2 * nodes)):
        a, b = r.randrange(nodes), r.randrange(nodes)
        if a == b:
            continue
        label = ""
        if r.random() < 0.55:
            words = [r.choice(WORDS) for _ in range(r.randint(1, 8))]
            if r.random() < 0.8:
                label = " ".join(words)
            else:  # three words per line
                label = "\\n".join(
                    " ".join(words[i : i + 3]) for i in range(0, len(words), 3)
                )
        lines.append(f"n{a} -> n{b}" + (f' [label="{label}"]' if label else ""))
    return "\n".join(lines + ["}"])


if __name__ == "__main__":
    if len(sys.argv) == 2:
        print(generate(int(sys.argv[1])))
    elif len(sys.argv) == 4:
        folder = Path(sys.argv[3])
        folder.mkdir(parents=True, exist_ok=True)
        for s in range(int(sys.argv[1]), int(sys.argv[2])):
            (folder / f"g{s}.gv").write_text(generate(s) + "\n")
    else:
        sys.exit(__doc__)
