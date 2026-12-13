export const fields = {
  detail: "description concept style language format notes",
  people:
    "age physical personality role clothes constants voice relations notes",
  episodes: "description script notes",
  scenes: "progress script stage notes",
  pictures: "style goal prompt notes",
  motion:
    "duration action dialogue stage camera expression sound continuity prompt notes",
  refs: "notes",
};
export const relations = {
  people: ["refs"],
  episodes: ["people", "refs"],
  scenes: ["episodes", "people", "refs"],
  pictures: ["scenes", "people", "motion", "refs"],
  motion: ["scenes", "people", "pictures", "refs"],
  refs: ["people", "episodes", "scenes", "pictures", "motion"],
};
