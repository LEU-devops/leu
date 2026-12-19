import type { Knex } from "knex";
import { DEV_EMAIL, email, ORG, syncSequences, TEAM } from "../seed-utils";

/**
 * Calendar events around the day the seed runs (so "this month" always has data), covering
 * the three formats (fixed time, span of hours, whole days), every kind of owner and a range
 * of audiences: public, students only, roster only, board only, another AAA's presidency.
 * The trainings repeat weekly, with one occurrence cancelled and one moved. Partnerships: a
 * party of two AAAs, and an invitation the AAAKI has not answered yet. The FODEU's sales
 * opening is connected to the party, and the AAAKI's Kit Inverno sales have an opening and a
 * closing (both linked to a product in 07_products).
 */

/** "YYYY-MM-DD" `offset` days from today in Brazil. */
function day(offset: number): string {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
    const [year, month, date] = today.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, date + offset)).toISOString().slice(0, 10);
}

/** UTC instant of `time` ("HH:MM", Brazil, UTC-3) `offset` days from today. */
function at(offset: number, time: string): string {
    return new Date(`${day(offset)}T${time}:00-03:00`).toISOString();
}

/** Weekday (0 = Sunday) of the day `offset` days from today. */
function weekday(offset: number): number {
    return new Date(`${day(offset)}T12:00:00Z`).getUTCDay();
}

type Owner = { organization_id: number } | { sports_team_id: number };

interface SeedEvent {
    id: number;
    title: string;
    type: string;
    owner: Owner;
    audiences: string[];
    timing: { starts_at: string; ends_at?: string } | { start_date: string; end_date: string };
    description?: string;
    location?: string;
    link_url?: string;
    status?: string;
    recurrence?: { weekdays: number[]; interval?: number; until?: string; count?: number };
    /** Accepted partners besides `owner`. */
    partners?: Owner[];
    created_by: string;
}

const EVENTS: SeedEvent[] = [
    {
        id: 1, title: "Abertura das vendas: FODEU", type: "vendas", owner: { organization_id: ORG.LEU },
        audiences: ["publico"], timing: { starts_at: at(2, "12:00") },
        link_url: "https://example.com/fodeu", created_by: email("lucas"),
    },
    {
        id: 2, title: "FODEU", type: "festa", owner: { organization_id: ORG.LEU },
        audiences: ["publico"], timing: { starts_at: at(16, "23:00"), ends_at: at(17, "05:00") },
        description: "A festa de encerramento do ano da LEU.", location: "Espaço Barão", created_by: email("lucas"),
    },
    {
        id: 3, title: "InterGestões: reunião de presidentes", type: "reuniao", owner: { organization_id: ORG.LEU },
        audiences: ["gestao", "presidencia_aaas"], timing: { starts_at: at(4, "19:00"), ends_at: at(4, "21:00") },
        location: "Sede da LEU", created_by: DEV_EMAIL,
    },
    {
        id: 4, title: "Copa Bixe", type: "copa", owner: { organization_id: ORG.LEU },
        audiences: ["publico"], timing: { start_date: day(24), end_date: day(26) },
        location: "FEF Unicamp", created_by: email("rafael"),
    },
    {
        id: 5, title: "Calourada FEE", type: "festa", owner: { organization_id: ORG.FEE },
        audiences: ["gestao", "filiados"], timing: { starts_at: at(9, "22:00"), ends_at: at(10, "04:00") },
        location: "Centro de Convivência", created_by: email("fernanda"),
    },
    {
        id: 6, title: "Treino Vôlei Masculino", type: "treino", owner: { sports_team_id: TEAM.FEE_VOLEI_M },
        audiences: ["elenco"], timing: { starts_at: at(-6, "20:00"), ends_at: at(-6, "22:00") },
        recurrence: { weekdays: [...new Set([weekday(-6), weekday(-4)])], until: day(90) },
        location: "Ginásio Multidisciplinar", created_by: DEV_EMAIL,
    },
    {
        id: 7, title: "Treino Futsal Feminino", type: "treino", owner: { sports_team_id: TEAM.FEE_FUTSAL_F },
        audiences: ["elenco", "filiados"], timing: { starts_at: at(2, "18:00"), ends_at: at(2, "19:30") },
        recurrence: { weekdays: [weekday(2)], interval: 2, count: 6 },
        location: "Quadra da FEEC", created_by: email("joao"),
    },
    {
        id: 8, title: "Reunião de diretoria", type: "reuniao", owner: { organization_id: ORG.FEA },
        audiences: [], timing: { starts_at: at(3, "18:30"), ends_at: at(3, "20:00") },
        created_by: email("isabela"),
    },
    {
        id: 9, title: "Amistoso de Vôlei Feminino", type: "jogo", owner: { sports_team_id: TEAM.KI_VOLEI_F },
        audiences: ["publico"], timing: { starts_at: at(6, "15:00"), ends_at: at(6, "17:00") },
        status: "cancelado", created_by: email("amanda"),
    },
    {
        id: 10, title: "TUSCA", type: "campeonato_externo", owner: { sports_team_id: TEAM.LEU_FUTSAL },
        audiences: ["publico"], timing: { start_date: day(35), end_date: day(38) },
        location: "São Carlos", created_by: email("rafael"),
    },
    {
        id: 12, title: "Arraiá das Engenharias", type: "festa", owner: { organization_id: ORG.FEE },
        partners: [{ organization_id: ORG.FEA }],
        audiences: ["publico"], timing: { starts_at: at(20, "21:00"), ends_at: at(21, "03:00") },
        location: "Estacionamento da FEEC", created_by: email("fernanda"),
    },
    {
        id: 11, title: "Abertura das vendas: Kit Inverno", type: "vendas", owner: { organization_id: ORG.KI },
        audiences: ["filiados", "gestao_aaas"], timing: { starts_at: at(-3, "10:00") },
        created_by: email("matheus"),
    },
    {
        id: 13, title: "Fechamento das vendas: Kit Inverno", type: "vendas", owner: { organization_id: ORG.KI },
        audiences: ["filiados", "gestao_aaas"], timing: { starts_at: at(5, "23:59") },
        created_by: email("matheus"),
    },
];

export async function seed(knex: Knex): Promise<void> {
    const createdAt = new Date().toISOString();
    await knex("calendar_events").insert(EVENTS.map((event) => ({
        id: event.id,
        title: event.title,
        description: event.description ?? null,
        type: event.type,
        starts_at: "starts_at" in event.timing ? event.timing.starts_at : null,
        ends_at: "starts_at" in event.timing ? event.timing.ends_at ?? null : null,
        start_date: "start_date" in event.timing ? event.timing.start_date : null,
        end_date: "start_date" in event.timing ? event.timing.end_date : null,
        location: event.location ?? null,
        link_url: event.link_url ?? null,
        status: event.status ?? "publicado",
        recurrence_weekdays: event.recurrence ? [...event.recurrence.weekdays].sort().join(",") : null,
        recurrence_interval: event.recurrence ? event.recurrence.interval ?? 1 : null,
        recurrence_until: event.recurrence?.until ?? null,
        recurrence_count: event.recurrence?.count ?? null,
        created_by: event.created_by,
        updated_by: event.created_by,
        created_at: createdAt,
        updated_at: createdAt,
    })));
    await syncSequences(knex, ["calendar_events"]);

    const ownerRow = (eventId: number, owner: Owner, invitedBy: string, status = "aceito") => ({
        event_id: eventId,
        organization_id: "organization_id" in owner ? owner.organization_id : null,
        sports_team_id: "sports_team_id" in owner ? owner.sports_team_id : null,
        status,
        invited_by: invitedBy,
        responded_by: status === "pendente" ? null : invitedBy,
        responded_at: status === "pendente" ? null : createdAt,
    });
    await knex("calendar_event_owners").insert([
        ...EVENTS.flatMap((event) => [event.owner, ...(event.partners ?? [])].map((owner) => ownerRow(event.id, owner, event.created_by))),
        // The Calourada FEE invited the AAAKI, which has not answered.
        ownerRow(5, { organization_id: ORG.KI }, email("fernanda"), "pendente"),
    ]);

    await knex("calendar_event_links").insert([
        { event_a_id: 1, event_b_id: 2, created_by: email("lucas"), created_at: createdAt },
        { event_a_id: 11, event_b_id: 13, created_by: email("matheus"), created_at: createdAt },
    ]);

    const audiences = EVENTS.flatMap((event) => event.audiences.map((audience) => ({ event_id: event.id, audience })));
    await knex("calendar_event_audiences").insert(audiences);

    // Volleyball: next week's first training is cancelled, the one after moves an hour later.
    await knex("calendar_event_exceptions").insert([
        { event_id: 6, occurrence_date: day(1), status: "cancelado", updated_by: DEV_EMAIL, updated_at: createdAt },
        {
            event_id: 6, occurrence_date: day(8), status: null, starts_at: at(8, "21:00"), ends_at: at(8, "23:00"),
            location: "Quadra externa", updated_by: DEV_EMAIL, updated_at: createdAt,
        },
    ]);

    // Dev pinned the KI sales opening to "Meu calendário".
    await knex("calendar_event_favorites").insert({ user_email: DEV_EMAIL, event_id: 11 });
}
