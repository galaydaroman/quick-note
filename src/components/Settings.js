import { createIcons, Settings as SettingsIcon } from 'lucide'
import contentManager, { STORAGE_SETTINGS_KEY } from '../modules/contentManager'

class Settings extends HTMLElement {
  constructor() {
    super()
    this.applySettings()
  }

  connectedCallback() {
    this.toggleButton = this.querySelector('#settings-toggle')
    this.themeSelect = this.querySelector('#theme-select')
    this.fontFamilySelect = this.querySelector('#font-family')

    this.toggleButton.addEventListener('click', () => this.toggle())
    this.themeSelect.addEventListener('change', this.onThemeChange.bind(this))
    this.fontFamilySelect.addEventListener('change', this.onFontFamilyChange.bind(this))
    window.addEventListener('storage', this.onStorageChange.bind(this))

    this.setupIcons()
  }

  toggle(force) {
    this.classList.toggle('open', force)

    if (this.classList.contains('open')) {
      this.loadSettings()
    }
  }

  onThemeChange(event) {
    contentManager.saveSettings({ theme: event.target.value })
    this.applySettings()
  }

  onFontFamilyChange(event) {
    contentManager.saveSettings({ fontFamily: event.target.value })
    this.applySettings()
  }

  onStorageChange(event) {
    if (event.storageArea === contentManager.storage) {
      if (event.key === STORAGE_SETTINGS_KEY || event.key === null) {
        this.loadSettings()
        this.applySettings()
      }
    }
  }

  loadSettings() {
    const settings = contentManager.readSettings()

    this.themeSelect.value = settings.theme
    this.fontFamilySelect.value = settings.fontFamily
  }

  applySettings() {
    this.applyTheme()
    this.applyFontFamily()
  }

  applyTheme() {
    const settings = contentManager.readSettings()
    const newTheme = settings.theme || this.detectSystemTheme()
    document.documentElement.classList.remove('dark', 'light')
    document.documentElement.classList.add(newTheme)
  }

  applyFontFamily() {
    this.editor = document.querySelector('content-editor')

    Object.values(this.editor.classList).forEach(className => {
      if (className.match(/^font-/)) {
        this.editor.classList.remove(className)
      }
    })

    const settings = contentManager.readSettings()
    this.editor.classList.add(`font-${settings.fontFamily}`)
  }

  detectSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  setupIcons() {
    createIcons({
      icons: {
        Settings: SettingsIcon
      }
    })
  }
}

customElements.define('app-settings', Settings)
