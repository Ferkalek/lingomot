/** Перезавантаження сторінки після оновлення service worker. Окремою функцією, щоб підміняти в тестах. */
export function reloadPage(): void {
  window.location.reload();
}