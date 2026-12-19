# Modelo do banco de dados

<!-- Gerado por `npm run schema:diagram` (backend/scripts/schema-diagram.ts) a partir das migrations. Não edite à mão. -->

Gerado rodando todas as migrations em um SQLite em memória. Os tipos são os registrados pelo SQLite;
tabelas, colunas e relações são as mesmas do Postgres de produção.

34 tabelas. Legenda: PK chave primária, FK chave estrangeira, UK única.

```mermaid
erDiagram
    award_recipients {
        integer award_id PK, FK "→ awards"
        varchar user_email PK, FK "→ users"
    }
    awards {
        integer id PK
        integer organization_id FK "→ organizations"
        integer sports_team_id FK "nullable, → sports_teams"
        varchar kind
        varchar title
        varchar placement "nullable"
        varchar competition "nullable"
        integer year
        datetime created_at
        integer participation_id FK "nullable, → participations"
    }
    calendar_event_audiences {
        integer event_id PK, FK "→ calendar_events"
        varchar audience PK
    }
    calendar_event_exceptions {
        integer id PK
        integer event_id FK "→ calendar_events"
        varchar occurrence_date
        varchar status "nullable"
        varchar starts_at "nullable"
        varchar ends_at "nullable"
        varchar start_date "nullable"
        varchar end_date "nullable"
        varchar location "nullable"
        varchar updated_by FK "nullable, → users"
        varchar updated_at
    }
    calendar_event_favorites {
        varchar user_email PK, FK "→ users"
        integer event_id PK, FK "→ calendar_events"
    }
    calendar_event_links {
        integer event_a_id PK, FK "→ calendar_events"
        integer event_b_id PK, FK "→ calendar_events"
        varchar created_by FK "nullable, → users"
        varchar created_at
    }
    calendar_event_owners {
        integer id PK
        integer event_id FK "→ calendar_events"
        integer organization_id FK "nullable, → organizations"
        integer sports_team_id FK "nullable, → sports_teams"
        varchar status
        varchar invited_by FK "nullable, → users"
        varchar responded_by FK "nullable, → users"
        varchar responded_at "nullable"
    }
    calendar_events {
        integer id PK
        varchar title
        text description "nullable"
        varchar type
        varchar starts_at "nullable"
        varchar ends_at "nullable"
        varchar start_date "nullable"
        varchar end_date "nullable"
        varchar location "nullable"
        varchar link_url "nullable"
        varchar status
        varchar created_by FK "nullable, → users"
        varchar updated_by FK "nullable, → users"
        varchar created_at
        varchar updated_at
        varchar recurrence_weekdays "nullable"
        integer recurrence_interval "nullable"
        varchar recurrence_until "nullable"
        integer recurrence_count "nullable"
    }
    calendar_feed_tokens {
        varchar user_email PK, FK "→ users"
        varchar token UK
        varchar created_at
    }
    copa_editions {
        integer id PK
        integer cup_id FK "→ cups"
        integer year
        varchar name "nullable"
        boolean is_current
        boolean finished
    }
    cups {
        integer id PK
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
        integer id PK
        varchar modality_code FK "→ modalities"
        varchar name
        boolean demonstrativa
        boolean revezamento
        boolean finished
        integer sort_order
        integer edition_id FK "nullable, → copa_editions"
    }
    matches {
        integer id PK
        integer edition_id FK "→ copa_editions"
        varchar modality_code FK "→ modalities"
        varchar stage
        integer round
        integer position
        integer team_a_id FK "nullable, → organizations"
        integer team_b_id FK "nullable, → organizations"
        varchar score_a "nullable"
        varchar score_b "nullable"
        integer winner_id FK "nullable, → organizations"
        integer next_match_id FK "nullable, → matches"
        varchar next_slot "nullable"
        varchar status
        datetime scheduled_at "nullable"
        integer venue_id FK "nullable, → venues"
        integer redator_team_id FK "nullable, → organizations"
        integer mesario_team_id FK "nullable, → organizations"
        boolean walkover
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
        integer id PK
        integer organization_id FK "→ organizations"
        varchar user_email FK "→ users"
        varchar role
        varchar director_area "nullable"
        varchar started_on
        varchar ended_on "nullable"
    }
    organizations {
        integer id PK
        varchar name UK
        varchar description "nullable"
        text gradient
        text logo_url "nullable"
        text banner_url "nullable"
        text accent_color "nullable"
        text about "nullable"
        text instagram "nullable"
        text website "nullable"
        text contact_email "nullable"
        text store_url "nullable"
        text short_name "nullable"
    }
    participation_athletes {
        integer participation_id PK, FK "→ participations"
        varchar user_email PK, FK "→ users"
    }
    participations {
        integer id PK
        varchar kind
        integer organization_id FK "→ organizations"
        integer sports_team_id FK "nullable, → sports_teams"
        varchar competition "nullable"
        integer year "nullable"
        integer placement "nullable"
        integer edition_id FK "nullable, → copa_editions"
        varchar modality_code FK "nullable, → modalities"
        datetime created_at
    }
    permissions {
        varchar email FK "→ users"
        varchar permission
    }
    product_images {
        integer id PK
        integer product_id FK "→ products"
        integer position
        varchar url
    }
    product_items {
        integer id PK
        integer product_id FK "→ products"
        integer position
        varchar description
    }
    product_sizes {
        integer id PK
        integer product_id FK "→ products"
        integer position
        varchar label
        integer price_cents "nullable"
        integer member_price_cents "nullable"
    }
    products {
        integer id PK
        integer organization_id FK "nullable, → organizations"
        integer sports_team_id FK "nullable, → sports_teams"
        varchar name
        text description "nullable"
        varchar category
        integer price_cents
        integer member_price_cents "nullable"
        varchar purchase_url "nullable"
        varchar status
        boolean sold_out
        integer sales_opens_event_id FK "nullable, → calendar_events"
        integer sales_closes_event_id FK "nullable, → calendar_events"
        varchar created_by FK "nullable, → users"
        varchar updated_by FK "nullable, → users"
        varchar created_at
        varchar updated_at
    }
    registrations {
        integer edition_id PK, FK "→ copa_editions"
        varchar modality_code PK, FK "→ modalities"
        integer team_id PK, FK "→ organizations"
    }
    sports_team_stints {
        integer id PK
        integer team_id FK "→ sports_teams"
        varchar user_email FK "→ users"
        varchar role
        varchar started_on
        varchar ended_on "nullable"
    }
    sports_teams {
        integer id PK
        integer organization_id FK "→ organizations"
        varchar name
    }
    time_slots {
        integer id PK
        datetime starts_at UK
        integer edition_id FK "nullable, → copa_editions"
    }
    users {
        varchar email PK
        varchar password
        varchar nickname
        text full_name "nullable"
        text ra UK "nullable"
        text cpf UK "nullable"
        text profile_photo_url "nullable"
    }
    venues {
        integer id PK
        varchar name
        integer parent_id FK "nullable, → venues"
    }

    users ||--o{ award_recipients : "user_email"
    awards ||--o{ award_recipients : "award_id"
    sports_teams |o--o{ awards : "sports_team_id"
    organizations ||--o{ awards : "organization_id"
    participations |o--o{ awards : "participation_id"
    calendar_events ||--o{ calendar_event_audiences : "event_id"
    users |o--o{ calendar_event_exceptions : "updated_by"
    calendar_events ||--o{ calendar_event_exceptions : "event_id"
    calendar_events ||--o{ calendar_event_favorites : "event_id"
    users ||--o{ calendar_event_favorites : "user_email"
    users |o--o{ calendar_event_links : "created_by"
    calendar_events ||--o{ calendar_event_links : "event_b_id"
    calendar_events ||--o{ calendar_event_links : "event_a_id"
    users |o--o{ calendar_event_owners : "responded_by"
    users |o--o{ calendar_event_owners : "invited_by"
    sports_teams |o--o{ calendar_event_owners : "sports_team_id"
    organizations |o--o{ calendar_event_owners : "organization_id"
    calendar_events ||--o{ calendar_event_owners : "event_id"
    users |o--o{ calendar_events : "updated_by"
    users |o--o{ calendar_events : "created_by"
    users ||--o{ calendar_feed_tokens : "user_email"
    cups ||--o{ copa_editions : "cup_id"
    modalities ||--o{ edition_modalities : "modality_code"
    copa_editions ||--o{ edition_modalities : "edition_id"
    organizations ||--o{ edition_organizations : "organization_id"
    copa_editions ||--o{ edition_organizations : "edition_id"
    organizations ||--o{ edition_results : "organization_id"
    copa_editions ||--o{ edition_results : "edition_id"
    organizations ||--o{ event_results : "team_id"
    events ||--o{ event_results : "event_id"
    modalities ||--o{ events : "modality_code"
    copa_editions |o--o{ events : "edition_id"
    organizations |o--o{ matches : "mesario_team_id"
    organizations |o--o{ matches : "redator_team_id"
    venues |o--o{ matches : "venue_id"
    matches |o--o{ matches : "next_match_id"
    organizations |o--o{ matches : "winner_id"
    organizations |o--o{ matches : "team_b_id"
    organizations |o--o{ matches : "team_a_id"
    modalities ||--o{ matches : "modality_code"
    copa_editions ||--o{ matches : "edition_id"
    organizations ||--o{ modality_results : "organization_id"
    modalities ||--o{ modality_results : "modality_code"
    copa_editions ||--o{ modality_results : "edition_id"
    users ||--o{ organization_positions : "user_email"
    organizations ||--o{ organization_positions : "organization_id"
    users ||--o{ participation_athletes : "user_email"
    participations ||--o{ participation_athletes : "participation_id"
    modalities |o--o{ participations : "modality_code"
    copa_editions |o--o{ participations : "edition_id"
    sports_teams |o--o{ participations : "sports_team_id"
    organizations ||--o{ participations : "organization_id"
    users ||--o{ permissions : "email"
    products ||--o{ product_images : "product_id"
    products ||--o{ product_items : "product_id"
    products ||--o{ product_sizes : "product_id"
    users |o--o{ products : "updated_by"
    users |o--o{ products : "created_by"
    calendar_events |o--o{ products : "sales_closes_event_id"
    calendar_events |o--o{ products : "sales_opens_event_id"
    sports_teams |o--o{ products : "sports_team_id"
    organizations |o--o{ products : "organization_id"
    organizations ||--o{ registrations : "team_id"
    modalities ||--o{ registrations : "modality_code"
    copa_editions ||--o{ registrations : "edition_id"
    users ||--o{ sports_team_stints : "user_email"
    sports_teams ||--o{ sports_team_stints : "team_id"
    organizations ||--o{ sports_teams : "organization_id"
    copa_editions |o--o{ time_slots : "edition_id"
    venues |o--o{ venues : "parent_id"
```
