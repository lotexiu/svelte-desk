# svelte-desk — Atlas em Svelte

Vitrine das bibliotecas `@lotexiu/*` feita com Svelte 5 e SvelteKit: uma mesa de trabalho com janelas arrastáveis, barra de tarefas, menu de aplicativos, temas e exemplos vivos de cada recurso.

**Ver funcionando:** https://lotexiu.github.io/ts-monorepo/svelte-desk/

As outras vitrines do mesmo projeto: [react-desk](https://lotexiu.github.io/ts-monorepo/react-desk/) e [angular-desk](https://lotexiu.github.io/ts-monorepo/angular-desk/).

## O que é

O app consome as bibliotecas do monorepo (`workspace:*`):

- `@lotexiu/typescript` — controles headless, janelas, tema, escalas, máscaras, tempo.
- `@lotexiu/dom` — ponteiro, foco, flutuantes, canvas em worker, variáveis CSS.
- `@lotexiu/br` — CPF, CNPJ, CEP.

Não existe um pacote `@lotexiu/svelte`: a ligação entre os signals da lib e o Svelte mora no próprio app, em `src/lib/reactive.svelte.ts` (`reactive`, `track`, e os anexos `part` e `portal`). Ela usa `createSubscriber` e anexos `{@attach}` do Svelte 5.

## Como está organizado

- `src/atlas/` — tudo o que não depende de framework: núcleo da mesa, temas e CSS, efeitos, programas de canvas e a lógica de cada exemplo. É o mesmo código das outras vitrines.
- `src/lib/shell/` — a mesa em Svelte: janelas, barra de tarefas, menu, relógio, notificações, bloqueio.
- `src/lib/ui/` — os controles visuais em cima dos controles headless.
- `src/lib/apps/` — um componente por exemplo, ligados ao catálogo em `app-components.ts`.

Exemplos que ainda não foram portados para o Svelte mostram um aviso na janela; a vitrine React já tem todos.

## Comandos

```bash
pnpm install
pnpm dev          # servidor de desenvolvimento
pnpm build        # build estático em build/
pnpm check        # svelte-check
```

O build estático usa `@sveltejs/adapter-static`. Para publicar sob um subcaminho (como no GitHub Pages), defina `VITE_BASE`, por exemplo `VITE_BASE=/ts-monorepo/svelte-desk/ pnpm build`.

As bibliotecas são lidas da pasta `dist` de cada pacote: depois de mudar uma biblioteca, rode `pnpm build` nela.
