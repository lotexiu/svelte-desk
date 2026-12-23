<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import { desk } from '@lotexiu/atlas/core/desk';
	import { profileSnapshot } from '@lotexiu/atlas/core/profiles';

	const windows = fromReactive(desk.windows);
	const profiles = fromReactive(profileSnapshot);

	const rows = $derived(
		windows.current
			.map((managed) => ({ managed, profile: profiles.current.get(managed.data.app.id) }))
			.sort(
				(left, right) =>
					(right.profile?.totalMilliseconds ?? 0) - (left.profile?.totalMilliseconds ?? 0)
			)
	);
	const grandTotal = $derived(
		rows.reduce((sum, row) => sum + (row.profile?.totalMilliseconds ?? 0), 0)
	);
</script>

<div class="page">
	<p class="muted small">
		Cada janela é observada pelas mudanças que o Svelte aplica no DOM dela: quantas atualizações
		recebeu e quanto custou o recálculo de layout de cada uma. Quem atualiza demais aparece no topo.
	</p>
	<div class="card" style="overflow: auto">
		<table style="width: 100%; border-collapse: collapse; font-size: 12px">
			<thead
				><tr class="muted" style="text-align: left"
					><th>Janela</th><th>Atualizações</th><th>Última</th><th>Média</th><th>Total</th><th>Parte</th
					><th>Libs</th></tr
				></thead
			>
			<tbody>
				{#each rows as row (row.managed.id)}
					{@const profile = row.profile}
					{@const share = grandTotal === 0 ? 0 : ((profile?.totalMilliseconds ?? 0) / grandTotal) * 100}
					<tr>
						<td><strong>{row.managed.data.app.title}</strong></td>
						<td class="mono">{profile?.renders ?? 0}</td>
						<td class="mono">{profile === undefined ? '—' : `${profile.lastMilliseconds.toFixed(1)} ms`}</td>
						<td class="mono"
							>{profile === undefined || profile.renders === 0
								? '—'
								: `${(profile.totalMilliseconds / profile.renders).toFixed(1)} ms`}</td
						>
						<td class="mono">{profile === undefined ? '—' : `${profile.totalMilliseconds.toFixed(0)} ms`}</td>
						<td style="min-width: 80px"
							><div style="height: 8px; background: var(--outline); border-radius: 999px"
								><div
									style="width: {share}%; height: 100%; background: var(--accent); border-radius: 999px"
								></div></div
							></td
						>
						<td class="small muted">{row.managed.data.app.libraries.length}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
