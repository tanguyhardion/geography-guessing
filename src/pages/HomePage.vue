<template>
  <div class="home">
    <nav class="topbar">
      <div class="topbar-inner">
        <span class="brand">
          <img class="logo" :src="logoUrl" alt="" />
          Quiz Géographique
        </span>
        <RouterLink :to="{ name: 'Stats' }" class="btn btn-quiet stats-link">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 20v-7M12 20V5M19 20v-10"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
            />
          </svg>
          Statistiques
        </RouterLink>
      </div>
    </nav>

    <header class="hero">
      <p class="eyebrow mono">{{ MODES.length }} quiz · cartes, drapeaux, capitales</p>
      <h1>Apprends la géographie, <br />une carte à la fois.</h1>
      <p class="lede">
        Cartes, drapeaux, capitales et départements : douze façons de réviser la
        géographie, à ton rythme.
      </p>
    </header>

    <main>
      <section
        v-for="category in categories"
        :key="category.id"
        class="category"
        :aria-labelledby="`cat-${category.id}`"
      >
        <div class="category-head">
          <h2 :id="`cat-${category.id}`">{{ category.title }}</h2>
          <p>{{ category.blurb }}</p>
        </div>

        <ul class="modes">
          <li
            v-for="mode in category.modes"
            :key="mode.id"
            class="mode"
            :class="{ open: openMode === mode.id }"
          >
            <component
              :is="mode.continents ? 'button' : RouterLink"
              v-bind="
                mode.continents
                  ? { type: 'button', 'aria-expanded': openMode === mode.id }
                  : { to: { name: 'Game', params: { modeId: mode.id } } }
              "
              class="mode-main"
              @click="mode.continents && toggle(mode.id)"
            >
              <span class="mode-text">
                <span class="mode-title">{{ mode.title }}</span>
                <span class="mode-blurb">{{ mode.blurb }}</span>
              </span>
              <span class="mode-meta">
                <span class="tabular">{{ mode.count }} {{ mode.unit }}</span>
                <span v-if="mode.best !== undefined" class="best tabular">
                  Record {{ formatClock(mode.best) }}
                </span>
              </span>
              <svg
                class="chevron"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M9 5l7 7-7 7"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </component>

            <div
              v-if="mode.continents && openMode === mode.id"
              class="continents"
            >
              <p>Choisis une zone :</p>
              <div class="chips">
                <RouterLink
                  :to="{ name: 'Game', params: { modeId: mode.id } }"
                  class="chip chip-all"
                >
                  Monde entier
                </RouterLink>
                <RouterLink
                  v-for="continent in CONTINENTS"
                  :key="continent"
                  :to="{
                    name: 'Game',
                    params: { modeId: mode.id },
                    query: { continent },
                  }"
                  class="chip"
                >
                  {{ continent }}
                </RouterLink>
              </div>
            </div>
          </li>
        </ul>
      </section>
    </main>

    <footer class="footer">
      Fait avec ❤️ par
      <a
        href="https://linkedin.com/in/tanguy-hardion"
        target="_blank"
        rel="noopener noreferrer"
      >
        Tanguy Hardion
      </a>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { CATEGORIES, CONTINENTS, MODES } from "../game/modes";
import { bestTimes, loadHistory } from "../utils/statsStorage";
import { formatClock } from "../utils/stringUtils";

const logoUrl = `${import.meta.env.BASE_URL}favicon.svg`;
const records = bestTimes(loadHistory());

const categories = CATEGORIES.map((category) => ({
  ...category,
  modes: MODES.filter((mode) => mode.category === category.id).map((mode) => ({
    ...mode,
    count: mode.build("all").questions.length,
    best: records[mode.id] as number | undefined,
  })),
}));

const openMode = ref<string | null>(null);
function toggle(id: string) {
  openMode.value = openMode.value === id ? null : id;
}
</script>

<style scoped lang="scss">
.home {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 80%, transparent);
  backdrop-filter: saturate(1.4) blur(12px);
}

.topbar-inner,
.hero,
main,
.footer {
  width: min(1080px, 100%);
  margin: 0 auto;
  padding-inline: 24px;
}

.topbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.logo {
  width: 26px;
  height: 26px;
}

.stats-link {
  min-height: 36px;
  padding: 0 12px;
  font-size: 0.9rem;
}

.hero {
  padding-top: clamp(56px, 9vw, 112px);
  padding-bottom: clamp(40px, 6vw, 72px);
  text-align: center;
}

.eyebrow {
  display: inline-block;
  padding: 5px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-2);
}

h1 {
  margin-top: 22px;
  font-size: clamp(2.4rem, 1.2rem + 5vw, 4.6rem);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

.lede {
  max-width: 34rem;
  margin: 20px auto 0;
  color: var(--ink-2);
  font-size: 1.125rem;
}

main {
  display: flex;
  flex-direction: column;
  gap: 56px;
  padding-bottom: 72px;
}

.category-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-bottom: 16px;

  h2 {
    font-size: 1.5rem;
  }

  p {
    color: var(--ink-2);
    font-size: 0.95rem;
  }
}

.modes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
  align-items: start;
  list-style: none;
}

.mode {
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: var(--shadow-1);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &:hover {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
    box-shadow: var(--shadow-2);
  }

  &.open {
    grid-column: 1 / -1;
    border-color: var(--accent);
  }
}

.mode-main {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    "text chevron"
    "meta chevron";
  align-items: center;
  gap: 14px 12px;
  width: 100%;
  padding: 20px 18px 18px 20px;
  border-radius: var(--radius);
  color: inherit;
  text-align: left;
  text-decoration: none;
}

.mode-text {
  grid-area: text;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mode-title {
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.25;
}

.mode-blurb {
  color: var(--ink-2);
  font-size: 0.9rem;
  line-height: 1.4;
}

.mode-meta {
  grid-area: meta;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 0.72rem;

  > span {
    padding: 3px 8px;
    border-radius: 6px;
    background: var(--surface-2);
    color: var(--ink-2);
  }
}

.mode-meta > .best {
  background: var(--ok-soft);
  color: var(--ok);
}

.chevron {
  grid-area: chevron;
  color: var(--ink-2);
  transition:
    color 0.15s ease,
    transform 0.15s ease;

  .mode:hover & {
    color: var(--ink);
  }

  .open & {
    transform: rotate(90deg);
    color: var(--accent);
  }
}

.continents {
  padding: 4px 20px 20px;
  border-top: 1px solid var(--line);

  p {
    margin: 14px 0 10px;
    color: var(--ink-2);
    font-size: 0.85rem;
  }
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
}

.chip-all {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--bg);

  &:hover {
    border-color: var(--ink);
    background: var(--ink);
    opacity: 0.86;
  }
}

.footer {
  margin-top: auto;
  padding-block: 28px;
  border-top: 1px solid var(--line);
  color: var(--ink-2);
  font-size: 0.88rem;
  text-align: center;

  a {
    color: var(--ink);
    font-weight: 500;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

@media (max-width: 760px) {
  .topbar-inner,
  .hero,
  main,
  .footer {
    padding-inline: 16px;
  }

  h1 br {
    display: none;
  }

  main {
    gap: 40px;
  }

  .modes {
    grid-template-columns: 1fr;
  }
}
</style>
