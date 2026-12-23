<script lang="ts">
	import { Form, writable } from '@lotexiu/typescript';
	import type { ThemeStyle } from '@lotexiu/typescript';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import FormControl from '$lib/ui/FormControl.svelte';

	let { themeStyle }: { themeStyle: ThemeStyle } = $props();

	const form = $derived(
		new Form({
			definitions: themeStyle.adjustments,
			values: writable(
				() => deskTheme.activeAdjustments() as never,
				(next) => deskTheme.setAdjustments(next as never)
			)
		})
	);
	const entries = $derived(
		Object.entries(form.controls as Record<string, unknown>).map(([identifier, control]) => ({
			identifier,
			control,
			label: (themeStyle.adjustments as Record<string, { label?: string }>)[identifier].label ?? identifier
		}))
	);
</script>

<div class="card">
	<h3>Ajustes do estilo — gerados por um Form</h3>
	{#each entries as entry (entry.identifier)}
		<div class="row">
			<span class="small" style="width: 140px">{entry.label}</span>
			<div class="grow"><FormControl control={entry.control} label={entry.identifier} /></div>
		</div>
	{/each}
</div>
