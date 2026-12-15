---
date: "2025-03-19"
end: "2025-08-14"
---

# Applying Machine Learning to Knot Diagram Reduction

:: Advisor: Dr. Deniz Kutluay

In knot theory, a knot is defined as an embedding of $S^1$ into $\mathbb{R}^3$. Knot diagrams are regular projections of knots onto $\mathbb{R}^2$ annotated with over/under crossing information[^1].

![fiveknots.png](knotml/fiveknots.png)

:: Figure 1. Knot diagrams of the 5 target knots ($0_1$, $3_1$, $4_1$, $5_1$, and $5_2$ from left to right).

The central issue in knot theory is the fact that any given knot has an infinite number of distinct knot diagrams and it is difficult to recognize which knot is represented by a given knot diagram. In fact, although it has been shown that the problem of recognizing the unknot is in $\mathrm{NP}$, there is still no known polynomial-time algorithm to identify whether two knot diagrams represent the same knot[^4].

A modern approach to the unknotting problem is to use machine learning to recognize knots. While recent studies have shown that feed-forward neural networks (FNNs) are capable of recognizing the unknot[^3], I sought to test whether FNNs could distinguish larger sets of distinct knots.

## Methodology

To test the accuracy of FNN models in recognizing a knot from its diagram, a significant hurdle I encountered was determining the optimal input representation. The naive approach of feeding raw images of knot diagrams into a network scales poorly in both computational cost and synthetic data generation, so I needed a lossless combinatorial encoding. Standard options include Dowker–Thistlethwaite (DT) notation, Gauss codes, braid words, and planar diagram (PD) notation.

Despite its relatively verbose format and large equivalence classes, I adopted PD notation because, unlike DT or Gauss codes, it unambiguously determines all oriented link diagrams directly from any planar projection, making it ideal for future scalability beyond single-component knots. Furthermore, converting an arbitrary diagram into a braid word requires a complex algorithm, whereas translating any planar diagram into PD notation is extremely straightforward.

![pdcode.png](knotml/pdcode.png)

:: Figure 2. Constructing the planar diagram code of a knot diagram of the $4_1$ knot.

For a dataset containing $n$ distinct knot types ($n$ ranging from $2$ to $5$), the FNN outputs a classification prediction over the $n$ target knots from Figure 1.

![knotml.png](knotml/knotml.png)

:: Figure 3. A visualized $(7, 7, 7)$ FNN, denoting $3$ hidden layers of $7$ neurons each.

Training and evaluating this FNN required a large labeled dataset of complex knot diagrams. Such diagrams can be constructed by starting with a minimal diagram and repeatedly applying random sequences of Reidemeister moves[^5].

![reidemeister.png](knotml/reidemeister.png)

:: Figure 4. The three Reidemeister moves, respectively the twist, the poke, and the slide.

Generating large datasets of scrambled diagrams for the five target knots presented a major hurdle, since existing Python knot theory libraries like SnapPy and pyknotid focus on diagram simplification rather than forward application of arbitrary Reidemeister moves. To overcome this, I developed a new Python library from scratch that implements the exact edge-reindexing rules for every subtype of R1, R2, and R3 directly on PD codes, giving me complete control over synthetic dataset generation. After many stages of design, implementation, and testing, I was finally able to generate the necessary data and train FNN models.

To analyze how model performance scales with complexity, I tested several FNNs of various sizes, ranging from $(5, 5)$ to $(60, 60, 60, 60)$. For each FNN under study, I collected a dataset of $300,000$ PD codes with $k$ or $k + 1$ crossings for even $k$ ranging from $6$ to $18$, partitioned equally among the $n$ target knots for each $n$, and split the data into training ($80\%$) and testing ($20\%$) sets.

## Findings

The results of this project suggest that FNNs are extremely promising in knot recognition problems. I observed surprisingly high accuracy in relatively small neural networks. In Table 1, each cell contains the accuracy of a $(60, 60)$ FNN on distinguishing $n$ knots from diagrams of $k$ to $k + 1$ crossings.

| $k$ | $n = 2$ | $n = 3$ | $n = 4$ | $n = 5$ |
| :---: | :---: | :---: | :---: | :---: |
| $6$ | $.9974$ | $.9976$ | $.9970$ | $.9976$ |
| $8$ | $.9901$ | $.9871$ | $.9873$ | $.9878$ |
| $10$ | $.9782$ | $.9687$ | $.9742$ | $.9679$ |
| $12$ | $.9697$ | $.9447$ | $.9530$ | $.9435$ |
| $14$ | $.9560$ | $.9218$ | $.9321$ | $.9102$ |
| $16$ | $.9450$ | $.8986$ | $.9091$ | $.8749$ |
| $18$ | $.9303$ | $.8803$ | $.8973$ | $.7880$ |

:: Table 1. Accuracy of a $(60, 60)$ FNN.

As shown in Table 1, accuracy declines predictably as both $n$ and $k$ increase, reaching $78.80\%$ in the most complex case ($n = 5$, $18$–$19$ crossings). Hypothesizing that this drop stemmed from limited model capacity and insufficient sampling of the rapidly growing Reidemeister equivalence classes, I used the University of Delaware's DARWIN supercomputer to generate an expanded dataset of $1,000,000$ diagrams for the $n = 5$, $k = 18$ case and scaled the network width. Under these conditions, a $(100, 100)$ FNN recovered accuracy to $88.79\%$ (compared to a $20\%$ random-guessing baseline).

## Conclusion

Modern neural networks routinely require thousands to millions of parameters. As such, the most surprising result of this project is how such high accuracy was achieved with FNN models that are relatively minuscule in size, bounded above by only $240$ neurons in total. An immediate next step for further research is to test FNN models of larger size with bigger datasets.

A fundamental issue in the methodology is in how input data is organized. Although PD notation is an excellent form to encode knot diagrams for a variety of reasons, plugging in PD codes as raw arrays of integers provides the FNN model with absolutely no sense of structure. One possible way to encode structure more directly is to model a knot diagram as a graph with crossings for vertices and strands between crossings for edges. With this model, I plan to apply a graph neural network to take advantage of this structure.

Additionally, recent studies have applied reinforcement learning (RL) in the unknotting problem[^2]. From this, I suspect that there is a large amount of potential in applying RL in simplifying knot diagrams. Rather than treating these problems as immediate recognition problems, I can treat knot simplification itself as a game played by an RL model by applying Reidemeister moves, which is rewarded by reducing the crossing number. With this methodology, this problem would generalize over all knots and links rather than only a select subset. Furthermore, I can also approach knot simplification as a problem in pathfinding on the Reidemeister graph of a knot towards knot diagrams of minimal crossings, in which a model is used as a heuristic in a standard pathfinding algorithm, such as an $A^*$ search.

## References

[^1]: W. B. R. Lickorish, An Introduction to Knot Theory, Graduate Texts in Mathematics, vol. 175, Springer, New York, 1997.
[^2]: A. Dranowski, Y. Kabkov, and D. Tubbenhauer, RL unknotter, hard unknots and unknotting number, preprint (2026), https://arxiv.org/abs/2603.07955.
[^3]: S. Gukov, J. Halverson, F. Ruehle, and P. Sułkowski, Learning to unknot, Mach. Learn.: Sci. Technol. 2 (2021), no. 2, 025035.
[^4]: J. Hass, J. C. Lagarias, and N. Pippenger, The computational complexity of knot and link problems, J. ACM 46 (1999), no. 2, 185–211.
[^5]: K. Reidemeister, Elementare Begründung der Knotentheorie, Abh. Math. Sem. Univ. Hamburg 5 (1927), no. 1, 24–32.
