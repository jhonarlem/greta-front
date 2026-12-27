// Cierra el modal visible mas reciente con Escape sin reabrir el cierre al
// hacer clic fuera. Si arriba hay un popover, lo deja para que lo cierre su
// propio componente.
export default defineNuxtPlugin(() => {
  function closeTopModal(event: KeyboardEvent) {
    if (event.key !== 'Escape') return

    const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'))
      .filter(dialog => dialog.getClientRects().length > 0)
    const topDialog = dialogs.at(-1)
    if (!topDialog) return

    const closeButton = topDialog.querySelector<HTMLElement>('[data-slot="close"]')
    if (!closeButton) return

    event.preventDefault()
    event.stopPropagation()
    closeButton.click()
  }

  document.addEventListener('keydown', closeTopModal, true)
})
