<script lang="ts">
	import { Disclosure, Select, signal, Switch, writable } from '@lotexiu/typescript';
	import { FileUtils } from '@lotexiu/dom';
	import { fromReactive, part } from '@lotexiu/svelte';
	import { headroomFor } from '@lotexiu/atlas/apps/equalizador/filters';
	import { readCurve, readEasyEffects } from '@lotexiu/atlas/apps/equalizador/formats';
	import { PRESETS } from '@lotexiu/atlas/apps/equalizador/presets';
	import {
		currentSetting,
		equalizerComparison,
		hearingComparison,
		measurementCurve,
		originalShown,
		selectedLineShown,
		targetCurve
	} from '@lotexiu/atlas/apps/equalizador/state';
	import type { TComparison, TCurvePoint } from '@lotexiu/atlas/apps/equalizador/types';
	import Icon from '$lib/ui/Icon.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';

	const NONE = 'none';
	const SNAPSHOT = 'snapshot';
	const FILE = 'file';

	let { report }: { report: (message: string) => void } = $props();

	const disclosure = new Disclosure();
	const open = fromReactive(disclosure.value);
	const measurement = fromReactive(measurementCurve);
	const target = fromReactive(targetCurve);
	const original = new Switch({ value: originalShown });
	const selectedLine = new Switch({ value: selectedLineShown });
	const chosen = signal<string | undefined>(NONE);

	function compareWith(comparison: TComparison | undefined) {
		equalizerComparison.set(comparison);
		if (comparison === undefined) hearingComparison.set(false);
	}

	async function loadFile() {
		const file = await FileUtils.choose({ accept: '.json,application/json' });
		if (file === undefined) return;
		try {
			const { bands, preamp } = readEasyEffects(await file.text());
			compareWith({ name: file.name.replace(/\.json$/i, ''), bands, preamp });
			chosen.set(FILE);
			report(`Comparando com ${file.name}. A linha tracejada curta é o outro preset.`);
		} catch {
			report('Não consegui ler esse preset.');
		}
	}

	function choose(key: string | undefined) {
		if (key === undefined) return;
		if (key === FILE) {
			void loadFile();
			return;
		}
		chosen.set(key);
		if (key === NONE) compareWith(undefined);
		else if (key === SNAPSHOT) compareWith({ name: 'foto salva', ...currentSetting() });
		else
			compareWith({
				name: PRESETS[key].label,
				bands: PRESETS[key].bands,
				preamp: headroomFor(PRESETS[key].bands)
			});
	}

	const other = new Select<unknown, string>({
		items: [
			{ value: NONE, label: 'Comparar com: nada' },
			{ value: SNAPSHOT, label: 'Foto da configuração atual' },
			{ value: FILE, label: 'Um arquivo .json…' },
			...Object.entries(PRESETS).map(([value, { label }]) => ({ value, label }))
		],
		value: writable<string | undefined>(() => chosen(), choose)
	});

	async function loadCurve(apply: (curve: readonly TCurvePoint[]) => void, explanation: string) {
		const file = await FileUtils.choose({ accept: '.txt,.csv' });
		if (file === undefined) return;
		try {
			apply(readCurve(await file.text()));
			report(explanation);
		} catch {
			report('Não consegui ler a curva. Use um .txt ou .csv com frequência e dB em cada linha.');
		}
	}

	function clearCurves() {
		measurementCurve.set(undefined);
		targetCurve.set(undefined);
	}
</script>

<div class="equalizer-compare">
	<button
		type="button"
		{@attach part(disclosure, 'trigger')}
		class="btn"
		data-size="small"
		onclick={disclosure.toggle}
	>
		Comparar <Icon name="ChevronDown" size={14} />
	</button>
	<div {@attach part(disclosure, 'content')}>
		{#if open.current}
			<div class="card equalizer-compare-panel">
				<div class="row">
					<span class="small">Linha original</span>
					<SwitchView control={original} label="Mostrar linha original" />
					<span class="small">Banda selecionada</span>
					<SwitchView control={selectedLine} label="Mostrar só a banda selecionada" />
					<div class="equalizer-wide"><SelectView control={other} label="Outro preset" /></div>
				</div>
				<div class="row">
					<button
						type="button"
						class="btn"
						data-size="small"
						onclick={() =>
							void loadCurve(
								(curve) => measurementCurve.set(curve),
								'Medição carregada: a linha original agora é o seu fone.'
							)}>Carregar medição do fone…</button
					>
					<button
						type="button"
						class="btn"
						data-size="small"
						onclick={() =>
							void loadCurve(
								(curve) => targetCurve.set(curve),
								'Alvo carregado: aproxime a linha do resultado da linha pontilhada.'
							)}>Carregar curva alvo…</button
					>
					{#if measurement.current !== undefined || target.current !== undefined}
						<button type="button" class="btn" data-size="small" onclick={clearCurves}
							>Remover medição e alvo</button
						>
					{/if}
				</div>
				<p class="muted small">
					Medição e alvo: arquivo .txt ou .csv com frequência e dB em cada linha.
				</p>
			</div>
		{/if}
	</div>
</div>
