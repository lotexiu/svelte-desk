<script lang="ts">
	import { now } from '@lotexiu/atlas/core/clock';
	import { fromReactive } from '@lotexiu/svelte';

	const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
	const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

	const current = fromReactive(now);
</script>

<div class="login-clock"><strong>{timeFormat.format(current.current)}</strong><span>{dateFormat.format(current.current)}</span></div>
