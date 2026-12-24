<script lang="ts">
	import { AhoCorasick, StringUtils, Switch } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';

	const SAMPLE = `A biblioteca separa o que é lógica do que é aparência. O controle headless guarda o estado, as regras e os atributos de acessibilidade; quem desenha é a aplicação. Assim a mesma janela, o mesmo menu e o mesmo formulário aparecem de formas diferentes em cada tema, sem repetir a lógica. O sinal avisa quem depende dele, a escala converte números em posições, o caminho desenha a curva e a mola dá peso ao movimento. Tudo isso roda sem tocar no DOM, exceto na camada que escuta ponteiro, foco e rolagem.`;
	const DEFAULT_TERMS = 'controle, sinal, janela, aparência, mola';
	const TERM_COLORS = ['var(--accent-soft)', 'color-mix(in srgb, var(--success) 35%, transparent)', 'color-mix(in srgb, var(--warning) 40%, transparent)', 'color-mix(in srgb, var(--danger) 30%, transparent)'];
	const CODE = "const automato = AhoCorasick.compile('controle', 'sinal', 'janela')\nautomato.scan(texto)   // [{ patternId, start, end }]";

	type TPiece = { readonly text: string; readonly patternId?: number };

	let rawTerms = $state(DEFAULT_TERMS);
	const accentSwitch = new Switch({ value: true });
	const ignoreAccents = fromReactive(accentSwitch.value);

	const terms = $derived(rawTerms.split(',').map((term) => term.trim()).filter((term) => term.length > 0));
	const result = $derived.by(() => {
		const fold = (text: string) => (ignoreAccents.current ? StringUtils.noAccent(text).toLowerCase() : text);
		const automaton = AhoCorasick.compile(...terms.map(fold));
		const started = performance.now();
		const matches = automaton.scan(fold(SAMPLE));
		return { matches, milliseconds: performance.now() - started };
	});
	const counts = $derived(terms.map((_term, patternId) => result.matches.filter((match) => match.patternId === patternId).length));
	const pieces = $derived.by(() => {
		const collected: TPiece[] = [];
		let cursor = 0;
		for (const match of [...result.matches].sort((left, right) => left.start - right.start)) {
			if (match.start < cursor) continue;
			if (match.start > cursor) collected.push({ text: SAMPLE.slice(cursor, match.start) });
			collected.push({ text: SAMPLE.slice(match.start, match.end), patternId: match.patternId });
			cursor = match.end;
		}
		collected.push({ text: SAMPLE.slice(cursor) });
		return collected;
	});

	const color = (index: number) => TERM_COLORS[index % TERM_COLORS.length];
</script>

<div class="page">
	<PageHeader title="Busca em texto" summary="O AhoCorasick procura todas as palavras de uma vez, em uma só passada pelo texto. StringUtils.noAccent permite achar “aparencia” em “aparência”." />
	<div class="card">
		<label class="grid" style="gap: 4px">
			<span class="small muted">Palavras, separadas por vírgula</span>
			<input class="field" bind:value={rawTerms} aria-label="Palavras procuradas" />
		</label>
		<div class="row small"><SwitchView control={accentSwitch} label="Ignorar acentos e maiúsculas" /> ignorar acentos e maiúsculas</div>
		<div class="row small">
			{#each terms as term, index (term)}
				<span class="badge" style:background={color(index)}>{term}: {counts[index]}</span>
			{/each}
			<span class="badge">{result.matches.length} ocorrências em {result.milliseconds.toFixed(3)} ms</span>
		</div>
	</div>
	<div class="card" style="display: block; line-height: 1.8">
		{#each pieces as piece, position (position)}
			{#if piece.patternId === undefined}
				<span>{piece.text}</span>
			{:else}
				<mark style="color: inherit; border-radius: 4px; padding: 0 2px" style:background={color(piece.patternId)}>{piece.text}</mark>
			{/if}
		{/each}
	</div>
	<pre class="code">{CODE}</pre>
</div>
