<script lang="ts">
	import type { Checkbox } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	let { control, label }: { control: Checkbox; label: string } = $props();

	const symbol = $derived(
		track(() => {
			const checked = control.value();
			return checked === true ? '☑' : checked === 'mixed' ? '▣' : '☐';
		})
	);
</script>

<button class="btn" data-size="small" aria-label={label} onclick={() => control.toggle()} onkeydown={control.keydown} {@attach part(control, 'root')}>
	{symbol.current} {label}
</button>
