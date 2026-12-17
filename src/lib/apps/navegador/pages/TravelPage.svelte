<script lang="ts">
	import { Duration, PlainTime, TextField } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	const LEGS = [
		{ id: 'flight', label: 'Voo', minutes: 135 },
		{ id: 'connection', label: 'Conexão', minutes: 50 },
		{ id: 'bus', label: 'Ônibus até o centro', minutes: 95 }
	];

	const clockText = (time: PlainTime) => time.toString().slice(0, 5);
	const spanText = (duration: Duration) =>
		`${Math.floor(duration.total('hours'))}h ${String(duration.total('minutes') % 60).padStart(2, '0')}min`;

	const departure = new TextField<unknown>({ mask: 'time-hm' });
	departure.input('2130');
	const departureText = fromReactive(departure.value);
	let skipped = $state<readonly string[]>([]);

	const start = $derived(PlainTime.tryParse(departureText.current));
	const legs = $derived(LEGS.filter((leg) => !skipped.includes(leg.id)));
	const schedule = $derived(
		legs.map((leg, index) => {
			const before = Duration.from({
				minutes: legs.slice(0, index).reduce((sum, previous) => sum + previous.minutes, 0)
			});
			return {
				...leg,
				from: start?.add(before),
				to: start?.add(before.add({ minutes: leg.minutes }))
			};
		})
	);
	const total = $derived(
		Duration.from({ minutes: legs.reduce((sum, leg) => sum + leg.minutes, 0) })
	);

	function toggleLeg(id: string) {
		skipped = skipped.includes(id)
			? skipped.filter((skippedId) => skippedId !== id)
			: [...skipped, id];
	}
</script>

<div class="grid">
	<h2>Horários de viagem</h2>
	<div class="card">
		<span class="small">Saída</span>
		<TextFieldView control={departure} label="Horário de saída" placeholder="hh:mm" />
		<div class="row">
			{#each LEGS as leg (leg.id)}
				<button
					type="button"
					class="btn"
					data-size="small"
					data-kind={skipped.includes(leg.id) ? undefined : 'primary'}
					aria-pressed={!skipped.includes(leg.id)}
					onclick={() => toggleLeg(leg.id)}>{leg.label}</button
				>
			{/each}
		</div>
	</div>
	{#each schedule as leg (leg.id)}
		<div class="card row">
			<strong class="grow">{leg.label}</strong>
			<span class="mono"
				>{leg.from === undefined || leg.to === undefined
					? '—'
					: `${clockText(leg.from)} → ${clockText(leg.to)}`}</span
			>
		</div>
	{/each}
	<p>
		Tempo total: <strong>{spanText(total)}</strong>
		{#if start !== undefined}
			· chegada às <strong>{clockText(start.add(total))}</strong>
		{/if}
	</p>
</div>
