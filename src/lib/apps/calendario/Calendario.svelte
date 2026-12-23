<script lang="ts">
	import { PlainDate } from '@lotexiu/typescript';
	import type { TIsoWeekday } from '@lotexiu/typescript';
	import { WEEKDAY_NAMES } from '@lotexiu/atlas/ui/weekday-names';
	import MonthGrid from '$lib/ui/MonthGrid.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';

	const WEEK_STARTS: readonly { readonly value: TIsoWeekday; readonly label: string }[] = [{ value: 1, label: 'Segunda' }, { value: 7, label: 'Domingo' }];
	const CODE = 'const celulas = CalendarUtils.month(2026, 12, { weekStart: 1 })\nconst hoje = PlainDate.today()\nhoje.add({ months: 1 }).toString()';

	const today = PlainDate.today();
	let visible = $state(today.with({ day: 1 }));
	let selected = $state(today);
	let rangeEnd = $state<PlainDate | undefined>(undefined);
	let weekStart = $state<TIsoWeekday>(1);

	const range = $derived<readonly [PlainDate, PlainDate] | undefined>(rangeEnd === undefined ? undefined : PlainDate.compare(selected, rangeEnd) <= 0 ? [selected, rangeEnd] : [rangeEnd, selected]);

	function choose(date: PlainDate, extend: boolean) {
		if (extend) rangeEnd = date;
		else {
			selected = date;
			rangeEnd = undefined;
		}
	}

	function goToday() {
		visible = today.with({ day: 1 });
		choose(today, false);
	}
</script>

<div class="page">
	<PageHeader title="Calendário" summary="A grade vem de CalendarUtils.month e as contas de PlainDate: datas exatas, sem fuso. Clique escolhe um dia; Shift + clique escolhe um intervalo." />
	<div class="grid" style="grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: start">
		<div class="card">
			<MonthGrid {visible} {today} {selected} {weekStart} {range} onvisiblechange={(next) => (visible = next)} onchoose={choose} />
			<div class="row">
				<button class="btn" data-size="small" onclick={goToday}>Hoje</button>
				<span class="small muted">semana começa em</span>
				{#each WEEK_STARTS as option (option.value)}
					<button class="btn" data-size="small" data-kind={weekStart === option.value ? 'primary' : undefined} onclick={() => (weekStart = option.value)}>{option.label}</button>
				{/each}
			</div>
		</div>
		<div class="card">
			<h3>Dia escolhido</h3>
			<strong>{selected.toString()}</strong>
			<div class="grid small" style="gap: 4px">
				<span>dia da semana: <span class="mono">{WEEKDAY_NAMES[selected.dayOfWeek]}</span></span>
				<span>dia do ano: <span class="mono">{selected.dayOfYear}</span> de <span class="mono">{selected.daysInYear}</span></span>
				<span>dias no mês: <span class="mono">{selected.daysInMonth}</span></span>
				<span>ano bissexto: <span class="mono">{selected.inLeapYear ? 'sim' : 'não'}</span></span>
				<span>faltam para hoje: <span class="mono">{selected.daysUntil(today)}</span> dias</span>
				<span>daqui a 1 mês: <span class="mono">{selected.add({ months: 1 }).toString()}</span></span>
				<span>daqui a 100 dias: <span class="mono">{selected.add({ days: 100 }).toString()}</span></span>
				{#if range !== undefined}
					<span>intervalo: <span class="mono">{range[0].daysUntil(range[1]) + 1}</span> dias</span>
				{/if}
			</div>
		</div>
	</div>
	<pre class="code">{CODE}</pre>
</div>
