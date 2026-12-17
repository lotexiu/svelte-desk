<script lang="ts">
	import type { RadioGroup } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';
	import RadioItem from './RadioItem.svelte';

	let { control, label }: { control: RadioGroup<string, string>; label?: string } = $props();

	const keys = $derived(track(() => control.collection.keys()));
</script>

<div class="row" style="gap: 4px" role="radiogroup" tabindex="-1" aria-label={label} onkeydown={control.keydown} {@attach part(control, 'root')}>
	{#each keys.current as key (key)}
		<RadioItem {control} choice={key} />
	{/each}
</div>
