<script lang="ts">
	import { Random, Slider, Switch, Virtualizer, writable } from '@lotexiu/typescript';
	import { fromReactive, track, virtualizer } from '@lotexiu/svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';

	const FIRST_NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Eva', 'Felipe', 'Gabi', 'Hugo', 'Iara', 'João', 'Késia', 'Luan'];
	const LAST_NAMES = ['Silva', 'Souza', 'Costa', 'Lima', 'Pereira', 'Rocha', 'Alves', 'Melo', 'Dias', 'Nunes'];
	const FIXED_HEIGHT = 32;
	const COUNT_STEPS = [1_000, 10_000, 100_000, 1_000_000];

	function rowFor(index: number) {
		const random = new Random(index + 1);
		return { name: `${FIRST_NAMES[random.int(0, FIRST_NAMES.length - 1)]} ${LAST_NAMES[random.int(0, LAST_NAMES.length - 1)]}`, score: random.int(0, 1000), height: 28 + random.int(0, 3) * 12 };
	}

	const countStep = new Slider({ min: 0, max: COUNT_STEPS.length - 1, step: 1, value: 2, format: (value) => COUNT_STEPS[value].toLocaleString('pt-BR') });
	const heightSwitch = new Switch({ value: false });
	const variable = fromReactive(heightSwitch.value);
	const step = fromReactive(countStep.value);
	let container: HTMLDivElement | null = $state(null);
	let target = $state('5000');

	const count = $derived(COUNT_STEPS[step.current]);
	const rows = $derived(new Virtualizer({ count: writable(() => COUNT_STEPS[countStep.value()], () => {}), itemSize: variable.current ? (index) => rowFor(index).height : FIXED_HEIGHT, overscan: 4 }));
	const items = $derived(track(() => rows.items()));
	const totalSize = $derived(track(() => rows.totalSize()));
	const scrollOffset = $derived(track(() => rows.scrollOffset()));

	function scrollTo(alignment: 'start' | 'center' | 'end') {
		const offset = rows.scrollToIndex(Number(target) || 0, alignment);
		container?.scrollTo({ top: offset });
	}
</script>

<div style="display: grid; grid-template-rows: auto 1fr; height: 100%">
	<div class="page" style="padding-bottom: 0">
		<div class="row">
			<div class="grow"><h1>Lista virtual</h1><p class="muted small">Só as linhas visíveis existem no DOM. A conta é do <span class="mono">Virtualizer</span>.</p></div>
			<div class="row small"><SwitchView control={heightSwitch} label="Alturas variáveis" /> alturas variáveis</div>
		</div>
		<div class="row">
			<span class="small muted">Linhas</span>
			<div style="width: 240px"><SliderView control={countStep} label="Quantidade de linhas" /></div>
		</div>
		<div class="row small">
			<span class="badge">{count.toLocaleString('pt-BR')} linhas</span>
			<span class="badge" data-tone="success">{items.current.length} no DOM</span>
			<span class="badge">altura total {Math.round(totalSize.current).toLocaleString('pt-BR')}px</span>
			<span class="badge">rolagem {Math.round(scrollOffset.current).toLocaleString('pt-BR')}px</span>
		</div>
		<div class="row">
			<input class="field" style="width: 120px" inputmode="numeric" bind:value={target} aria-label="Índice" />
			{#each ['start', 'center', 'end'] as const as alignment (alignment)}
				<button class="btn" data-size="small" onclick={() => scrollTo(alignment)}>ir ({alignment})</button>
			{/each}
		</div>
	</div>
	<div bind:this={container} style="overflow: auto; margin: var(--gap); border: var(--border-width) solid var(--outline); border-radius: var(--radius)" {@attach virtualizer(rows)}>
		<div style="height: {totalSize.current}px; position: relative">
			{#each items.current as item (item.index)}
				{@const row = rowFor(item.index)}
				<div style="position: absolute; top: {item.start}px; left: 0; right: 0; height: {item.size}px; display: flex; align-items: center; gap: 12px; padding: 0 12px; border-bottom: 1px solid var(--outline); background: {item.index % 2 ? 'transparent' : 'var(--accent-soft)'}">
					<span class="mono muted small" style="width: 80px">#{item.index.toLocaleString('pt-BR')}</span>
					<span class="grow">{row.name}</span>
					<span class="mono small">{row.score}</span>
				</div>
			{/each}
		</div>
	</div>
</div>
