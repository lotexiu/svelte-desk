<script lang="ts">
	import type { RadioGroup } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	let { control, choice }: { control: RadioGroup<string, string>; choice: string } = $props();

	const label = $derived(track(() => control.collection.get(choice)?.label ?? choice));
	const checked = $derived(track(() => control.value() === choice));
</script>

<button class="btn" data-size="small" data-kind={checked.current ? 'primary' : undefined} onclick={() => control.choose(choice)} {@attach part(control, 'item', choice)}>
	{label.current}
</button>
