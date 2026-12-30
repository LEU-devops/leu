# Modelo do banco de dados

<!-- Gerado por `npm run schema:diagram` (backend/scripts/schema-diagram.ts) a partir do schema do Drizzle (backend/src/db/schema). Não edite à mão. -->

26 tabelas. Legenda: PK chave primária, FK chave estrangeira, UK única.

```mermaid
erDiagram
    attempts {
        varchar key PK
        integer total
        timestamp expires_at
    }
    award_recipients {
        integer award_id PK, FK "→ awards"
        varchar user_email PK, FK "→ users"
    }
    awards {
        serial id PK
        integer organization_id FK "→ organizations"
        integer sports_team_id FK "nullable, → sports_teams"
        integer participation_id FK "nullable, → participations"
        varchar kind
        varchar title
        varchar placement "nullable"
        varchar competition "nullable"
        integer year
        timestamp created_at
    }
    cliques_dm {
        varchar time PK
        date dia PK
        integer total
    }
    contatos {
        serial id PK
        varchar assunto
        varchar origem
        varchar nome
        varchar email
        varchar telefone "nullable"
        varchar empresa "nullable"
        varchar cargo "nullable"
        varchar instituicao "nullable"
        varchar curso "nullable"
        varchar atletica "nullable"
        text interesses
        text mensagem
        boolean consentimento
        timestamp consentimento_em
        varchar status
        timestamp criado_em
        varchar ip_hash "nullable"
    }
    copa_editions {
        serial id PK
        integer cup_id FK "→ cups"
        integer year
        varchar name "nullable"
        boolean is_current
        boolean finished
    }
    cups {
        serial id PK
        varchar name UK
    }
    edition_modalities {
        integer edition_id PK, FK "→ copa_editions"
        varchar modality_code PK, FK "→ modalities"
    }
    edition_organizations {
        integer edition_id PK, FK "→ copa_editions"
        integer organization_id PK, FK "→ organizations"
        varchar display_name
        boolean bonus_torcida
        integer penalty_points
    }
    edition_results {
        integer edition_id PK, FK "→ copa_editions"
        integer organization_id PK, FK "→ organizations"
        integer position
        integer points "nullable"
    }
    event_results {
        integer event_id PK, FK "→ events"
        integer team_id FK "→ organizations"
        integer position PK
    }
    events {
        serial id PK
        integer edition_id FK "→ copa_editions"
        varchar modality_code FK "→ modalities"
        varchar name
        boolean demonstrativa
        boolean revezamento
        boolean finished
        integer sort_order
    }
    matches {
        serial id PK
        integer edition_id FK "→ copa_editions"
        varchar modality_code FK "→ modalities"
        varchar stage
        integer round
        integer position
        integer next_match_id FK "nullable, → matches"
        varchar next_slot "nullable"
        integer team_a_id FK "nullable, → organizations"
        integer team_b_id FK "nullable, → organizations"
        varchar score_a "nullable"
        varchar score_b "nullable"
        integer winner_id FK "nullable, → organizations"
        boolean walkover
        varchar status
        timestamp scheduled_at "nullable"
        integer venue_id FK "nullable, → venues"
        integer redator_team_id FK "nullable, → organizations"
        integer mesario_team_id FK "nullable, → organizations"
    }
    modalities {
        varchar code PK
        varchar name
        varchar type
    }
    modality_results {
        integer edition_id PK, FK "→ copa_editions"
        varchar modality_code PK, FK "→ modalities"
        integer organization_id PK, FK "→ organizations"
        integer position
    }
    organization_positions {
        serial id PK
        integer organization_id FK "→ organizations"
        varchar user_email FK "→ users"
        varchar role
        varchar director_area "nullable"
        varchar started_on
        varchar ended_on "nullable"
    }
    organizations {
        serial id PK
        varchar kind
        varchar short_name UK
        varchar name UK
        text gradient
        text accent_color "nullable"
        text logo_url "nullable"
        text banner_url "nullable"
        text about "nullable"
        text instagram "nullable"
        text website "nullable"
        text contact_email "nullable"
        text store_url "nullable"
        varchar site_code UK "nullable"
        text courses
        integer founded_year "nullable"
    }
    participation_athletes {
        integer participation_id PK, FK "→ participations"
        varchar user_email PK, FK "→ users"
    }
    participations {
        serial id PK
        varchar kind
        integer organization_id FK "→ organizations"
        integer sports_team_id FK "nullable, → sports_teams"
        varchar competition "nullable"
        integer year "nullable"
        integer placement "nullable"
        integer edition_id FK "nullable, → copa_editions"
        varchar modality_code FK "nullable, → modalities"
        timestamp created_at
    }
    partidas_champions_leugue {
        varchar id PK
        varchar chave_casa
        varchar chave_fora "nullable"
        varchar atletica_casa "nullable"
        varchar atletica_fora "nullable"
        integer versao
        jsonb mesa
        timestamp atualizada_em
    }
    registrations {
        integer edition_id PK, FK "→ copa_editions"
        varchar modality_code PK, FK "→ modalities"
        integer team_id PK, FK "→ organizations"
    }
    sports_team_stints {
        serial id PK
        integer team_id FK "→ sports_teams"
        varchar user_email FK "→ users"
        varchar role
        varchar started_on
        varchar ended_on "nullable"
    }
    sports_teams {
        serial id PK
        integer organization_id FK "→ organizations"
        varchar name
    }
    time_slots {
        serial id PK
        integer edition_id FK "→ copa_editions"
        timestamp starts_at UK
    }
    users {
        varchar email PK
        uuid public_id UK
        varchar password
        varchar nickname
        text full_name "nullable"
        text ra UK "nullable"
        text profile_photo_url "nullable"
        text course "nullable"
    }
    venues {
        serial id PK
        varchar name
        integer parent_id FK "nullable, → venues"
    }

    awards ||--o{ award_recipients : "award_id"
    users ||--o{ award_recipients : "user_email"
    organizations ||--o{ awards : "organization_id"
    sports_teams |o--o{ awards : "sports_team_id"
    participations |o--o{ awards : "participation_id"
    cups ||--o{ copa_editions : "cup_id"
    copa_editions ||--o{ edition_modalities : "edition_id"
    modalities ||--o{ edition_modalities : "modality_code"
    copa_editions ||--o{ edition_organizations : "edition_id"
    organizations ||--o{ edition_organizations : "organization_id"
    copa_editions ||--o{ edition_results : "edition_id"
    organizations ||--o{ edition_results : "organization_id"
    events ||--o{ event_results : "event_id"
    organizations ||--o{ event_results : "team_id"
    copa_editions ||--o{ events : "edition_id"
    modalities ||--o{ events : "modality_code"
    copa_editions ||--o{ matches : "edition_id"
    modalities ||--o{ matches : "modality_code"
    matches |o--o{ matches : "next_match_id"
    organizations |o--o{ matches : "team_a_id"
    organizations |o--o{ matches : "team_b_id"
    organizations |o--o{ matches : "winner_id"
    venues |o--o{ matches : "venue_id"
    organizations |o--o{ matches : "redator_team_id"
    organizations |o--o{ matches : "mesario_team_id"
    copa_editions ||--o{ modality_results : "edition_id"
    modalities ||--o{ modality_results : "modality_code"
    organizations ||--o{ modality_results : "organization_id"
    organizations ||--o{ organization_positions : "organization_id"
    users ||--o{ organization_positions : "user_email"
    participations ||--o{ participation_athletes : "participation_id"
    users ||--o{ participation_athletes : "user_email"
    organizations ||--o{ participations : "organization_id"
    sports_teams |o--o{ participations : "sports_team_id"
    copa_editions |o--o{ participations : "edition_id"
    modalities |o--o{ participations : "modality_code"
    copa_editions ||--o{ registrations : "edition_id"
    modalities ||--o{ registrations : "modality_code"
    organizations ||--o{ registrations : "team_id"
    sports_teams ||--o{ sports_team_stints : "team_id"
    users ||--o{ sports_team_stints : "user_email"
    organizations ||--o{ sports_teams : "organization_id"
    copa_editions ||--o{ time_slots : "edition_id"
    venues |o--o{ venues : "parent_id"
```
