# svelte-desk — Atlas em Svelte

Vitrine das bibliotecas `@lotexiu/*` feita com Svelte 5 e SvelteKit: uma mesa de trabalho com janelas arrastáveis, barra de tarefas, menu de aplicativos, temas e exemplos vivos de cada recurso.

**Ver funcionando:** https://lotexiu.github.io/ts-monorepo/svelte-desk/

As outras vitrines do mesmo projeto: [react-desk](https://lotexiu.github.io/ts-monorepo/react-desk/) e [angular-desk](https://lotexiu.github.io/ts-monorepo/angular-desk/).

## O que é

O app consome as bibliotecas do monorepo (`workspace:*`):

- `@lotexiu/typescript` — controles headless, janelas, tema, escalas, máscaras, tempo.
- `@lotexiu/dom` — ponteiro, foco, flutuantes, canvas em worker, variáveis CSS.
- `@lotexiu/br` — CPF, CNPJ, CEP.
- `@lotexiu/svelte` — o adaptador: `fromReactive` e `track` transformam signals em valores que o Svelte 5 acompanha, e os anexos `part`, `portal`, `focusTrap`, `layer`, `outsidePointer`, `floating`, `drag`, `panZoom`, `windowFrame` e `virtualizer` ligam as partes headless ao DOM com `{@attach}`.

## Como está organizado

- `@lotexiu/atlas` (`packages/atlas` no monorepo): tudo o que não depende de framework, ou seja, núcleo da mesa, temas e CSS, efeitos, programas de canvas e a lógica de cada exemplo. As três vitrines usam o mesmo pacote.
- `src/lib/shell/` — a mesa em Svelte: janelas, barra de tarefas, menu, relógio, notificações, bloqueio.
- `src/lib/ui/` — os controles visuais em cima dos controles headless.
- `src/lib/apps/` — um componente por exemplo, ligados ao catálogo em `app-components.ts`.

Os 24 exemplos da vitrine React estão portados, inclusive o efeito de lente do mouse.

## Comandos

```bash
pnpm install
pnpm dev          # servidor de desenvolvimento
pnpm build        # build estático em build/
pnpm check        # svelte-check
```

O build estático usa `@sveltejs/adapter-static`. Para publicar sob um subcaminho (como no GitHub Pages), defina `VITE_BASE`, por exemplo `VITE_BASE=/ts-monorepo/svelte-desk/ pnpm build`.

As bibliotecas são lidas da pasta `dist` de cada pacote: depois de mudar uma biblioteca, rode `pnpm build` nela.
