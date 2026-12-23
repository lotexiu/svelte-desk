import { createFeedbackTargets } from '@lotexiu/atlas/apps/feedback/issue'
import { createHelpTopics } from '@lotexiu/atlas/apps/help/topics'
import type { TFramework } from '@lotexiu/atlas/core/framework'
import { createLibraryDescriber } from '@lotexiu/atlas/core/library-info'

const FRAMEWORK: TFramework = {
	id: 'svelte',
	name: 'Svelte',
	reactiveReader: { name: 'fromReactive', summary: 'Transforma um signal da lib em valor reativo do Svelte, lido com .current.' },
	help: {
		adapterRole: 'fromReactive, track e anexos ({@attach}) como part, portal, focusTrap e windowFrame, que ligam tudo ao Svelte.',
		readingParagraph: 'Em componentes, leia com fromReactive(signal).current: o Svelte inscreve quem lê e cancela sozinho quando ninguém mais lê.',
		readingCode: `const value = fromReactive(double)
value.current`,
		lifecycleSection: { heading: 'Como a ponte funciona', paragraphs: ['fromReactive usa createSubscriber, do próprio Svelte: ao ler .current dentro de um efeito ou do template, o Svelte assina o signal da lib e cancela a inscrição quando ninguém mais depende dele.'] },
		windowBinding: 'No Svelte, o anexo windowFrame faz isso e o anexo part aplica os atributos de cada parte.',
		windowCode: `<section {@attach windowFrame(frame)}>
  <header {@attach part(frame, 'titlebar')}>…</header>
</section>`,
		controlCode: `<div {@attach part(volume, 'thumb')} onkeydown={volume.keydown}></div>`,
		virtualCode: '<div {@attach virtualizer(rows)}>…</div>',
		panZoomBinding: 'o anexo panZoom liga tudo ao elemento',
		panZoomCode: `<div {@attach panZoom(view)} {@attach part(view, 'root')}>…</div>`,
	},
}

export const HELP_TOPICS = createHelpTopics(FRAMEWORK)
export const HELP_BY_ID = new Map(HELP_TOPICS.map((topic) => [topic.id, topic]))
export const FEEDBACK_TARGETS = createFeedbackTargets(FRAMEWORK)
export const describeLibrary = createLibraryDescriber(FRAMEWORK)
