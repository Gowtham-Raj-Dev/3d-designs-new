/** Who walks, from the left: id, height in metres, the clip for the walk and the clip for "someone points at me". */
export const WALKERS = [
  ["king", 1.75, "Walk", "Special"], ["cartoon-elephant", 1.75, "walk", "attack"], ["cheerleader", 1.45, "Walk", "Special"], ["fox", 1.15, "walk", "attack"],
  ["t-rex", 2.35, "walk", "attack"], ["firefighter", 1.6, "Walk", "Special"], ["cartoon-penguin", 1.05, "walk", "attack"], ["robo-cat-helper", 1.55, "Walk", "Special"],
  ["highland-cow", 1.4, "walk", "attack"], ["night-witch", 1.75, "Walk", "Special"], ["lion", 1.35, "walk", "attack"], ["head-chef", 1.8, "Walk", "Special"],
].map(([id, tall, walk, act]) => ({ id, tall, walk, act }));
