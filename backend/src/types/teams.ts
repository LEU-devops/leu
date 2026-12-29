/** The teams with a page in the site (/times/:id). Same ids of frontend/src/mocks/times.ts: change both together. */
export const TEAM_PAGES = [
    "basquete-masculino", "basquete-feminino", "futsal-masculino", "futsal-feminino", "futebol-de-campo-masculino",
    "handebol-masculino", "handebol-feminino", "volei-masculino", "volei-feminino", "beisebol-e-softbol", "rugby",
    "tenis", "tenis-de-mesa", "xadrez", "atletismo", "natacao", "judo", "cybears",
] as const;
export type TeamPage = (typeof TEAM_PAGES)[number];
