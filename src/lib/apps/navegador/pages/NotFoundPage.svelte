<script lang="ts">
	import { HOME_ADDRESS } from '@lotexiu/atlas/apps/navegador/address';
	import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types';

	let { address, go }: TPageProps = $props();
</script>

<div class="card">
	<h2>404</h2>
	<p class="muted small">Não existe nada em {address}.</p>
	<div class="row">
		<button type="button" class="btn" onclick={() => go(HOME_ADDRESS)}>Voltar ao início</button>
	</div>
</div>
