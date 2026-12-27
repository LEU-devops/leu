# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
People inside and outside Unicamp who want to know what the LEU is: students and athletes of the engineering courses, prospective students and their families, the general public, and companies evaluating a partnership. The site is informational first; partnerships are a secondary, open door.

## Product Purpose
Public, informational site of the LEU (Liga das Engenharias da Unicamp, sports since 2005). It explains what the league is, presents the 9 atléticas and the sports teams, shows events (JubiLEU, Copas, TUSCA), social actions, and offers a clear way for companies to propose a partnership. Success: a visitor understands the league in seconds and finds their atlética, team or partnership contact.

## Positioning
The only site that brings the 9 engineering atléticas of Unicamp, their teams and the league's events together in one place.

## Capabilities and Constraints
- Tabs (navigation) of the original site must stay: LEU, Atléticas, Times, Parceiros, Social, and the event group JubiLEU, Copas, TUSCA.
- Login ("Entrar") and the competition app (/home, /admin, chaveamentos) are out of scope and must keep working untouched.
- Club LEU and the LEU board (diretoria da LEU) were removed from the public site and must not return.
- Frontend: React + Vite + Tailwind 4 (existing). Content comes from mocks/API through services/leu.

## Brand Commitments
Keep the LEU red and black and the official logo (public/LEU, public/logos). Existing display font Archivo Black and Inter may be replaced by choices that fit the new direction. Reference archetype requested by the client: nike.com.br (bold athletic retail look), while keeping the original tabs.

## Evidence on Hand
Logos in public/logos, photos in public/fotos, LEU assets in public/LEU, garra.png. Mock content in src/mocks. No testimonials or metrics beyond what exists in mocks; do not fabricate.

## Product Principles
1. Explain the league at first glance, then let people dive into atlética, team or event.
2. Athletic energy through scale and imagery, not decoration.
3. Partners are welcomed, but never crowd the student/athlete story.
4. Original navigation stays predictable.

## Accessibility & Inclusion
Brazilian Portuguese (pt-BR). Mobile-first (students browse on phones). Keep keyboard focus, contrast and reduced-motion support.
