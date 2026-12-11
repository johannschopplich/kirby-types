// #region State Management

/**
 * Vue-reactive base of every Panel state, including features and modals.
 *
 * @example
 * ```ts
 * const { isOpen, message } = panel.notification.state();
 * ```
 *
 * @source panel/src/panel/state.ts
 */
export interface PanelState<TDefaults extends object = Record<string, any>> {
  /** Returns the state key, such as `"view"` or `"dialog"`. */
  key: () => string

  defaults: () => TDefaults

  /**
   * Restores the default state; on a feature, also clears its event
   * listeners.
   */
  reset: () => void

  /**
   * Sets a new state, filling missing and `null` properties from defaults; on
   * a feature, also replaces its event listeners with the state's `on`.
   */
  set: (state: Partial<TDefaults>) => TDefaults

  /**
   * Returns the current state, limited to the keys of `defaults()`. A `null`
   * or `undefined` value falls back to its default.
   */
  state: () => TDefaults
}
// #endregion

// #region Event Listeners

/**
 * @source panel/src/panel/listeners.ts
 */
export type PanelEventCallback<TReturn = any> = (...args: any[]) => TReturn

/**
 * @source panel/src/panel/listeners.ts
 */
export type PanelEventListenerMap<TEvents extends string = string> = Partial<
  Record<TEvents, PanelEventCallback>
>

/**
 * Event listener mixin of every feature and modal, such as `panel.view`,
 * `panel.dialog`, and `panel.drawer`, for custom events without a full
 * event bus.
 *
 * @example
 * ```ts
 * panel.dialog.addEventListener("submit", (value) => {
 *   console.log("Dialog submitted:", value);
 * });
 *
 * panel.dialog.emit("submit", formData);
 * ```
 *
 * @source panel/src/panel/listeners.ts
 */
export interface PanelEventListeners<TEvents extends string = string> {
  on: PanelEventListenerMap<TEvents>

  /**
   * Registers the listener for `event`, replacing any other one with a
   * console warning.
   */
  addEventListener: (event: TEvents, callback: PanelEventCallback) => void

  addEventListeners: (listeners?: PanelEventListenerMap<TEvents>) => void

  /** @returns Listener result, or `undefined` when no listener is registered */
  emit: <TReturn = any>(event: TEvents, ...args: any[]) => TReturn | undefined

  hasEventListener: (event: TEvents) => boolean

  listeners: () => PanelEventListenerMap<TEvents>

  removeEventListener: (event: TEvents) => void

  removeEventListeners: () => void
}
// #endregion

// #region Feature

/**
 * @source panel/src/panel/feature.ts
 * @source src/Panel/Response/JsonResponse.php
 * @source src/Panel/State.php
 */
export interface PanelFeatureDefaults {
  component: string | null

  /** Whether a `get()`, `post()`, or non-silent `load()` call is running. */
  isLoading: boolean

  on: PanelEventListenerMap

  /** Relative path, used for API requests and URL building. */
  path: string | null

  props: Record<string, any>

  /** URL query parameters from the latest request. */
  query: Record<string, any>

  /** Previous path for navigation and redirects. */
  referrer: string | null

  /**
   * Server time in milliseconds when the view was sent; `null` on other
   * features.
   */
  timestamp: number | null
}

/**
 * State that loads from the server, such as `panel.view` and `panel.dropdown`.
 *
 * @example
 * ```ts
 * // Load a view
 * await panel.view.load("/pages/home");
 *
 * // Open a dropdown with options
 * await panel.dropdown.open("pages/home/options");
 * ```
 *
 * @source panel/src/panel/feature.ts
 * @source panel/src/panel/panel.ts
 */
export interface PanelFeature<TDefaults extends PanelFeatureDefaults = PanelFeatureDefaults>
  extends PanelState<TDefaults>, PanelEventListeners, PanelFeatureDefaults {
  /**
   * Controller for canceling the pending request, created anew on each
   * `load()` call; `undefined` until the first load.
   */
  abortController: AbortController | undefined

  /** @returns Response data or `false` on error */
  get: (url: string | URL, options?: PanelRequestOptions) => Promise<Record<string, any> | false>

  /**
   * Loads a feature from the server and opens it. The response may open
   * other features too, such as a drawer or a notification. Registers the
   * `on` listeners from `options` after the loaded state is set.
   */
  load: (url: string | URL, options?: PanelRequestOptions) => Promise<TDefaults>

  /**
   * Delegates to `load()` for a URL, otherwise sets the state directly.
   *
   * @param options - Request options, or a function to register as the `submit` listener
   */
  open: (
    feature: string | URL | Partial<TDefaults>,
    options?: PanelRequestOptions | PanelEventCallback,
  ) => Promise<TDefaults>

  /**
   * Sends a POST request to the feature's path.
   *
   * @param value - Data to send (default: `props.value`)
   * @returns Response data or `false` on error
   * @throws Error if feature has no path
   */
  post: (
    value?: Record<string, any>,
    options?: PanelRequestOptions,
  ) => Promise<Record<string, any> | false>

  /**
   * Reloads the props from the server, updating them only when the response
   * targets the same component.
   *
   * @returns The feature's state after refresh, or `undefined` when the
   *   request fails or the response targets another component
   */
  refresh: (options?: PanelRefreshOptions) => Promise<TDefaults | undefined>

  /**
   * Reloads the feature by re-opening its current URL.
   *
   * @returns `false` if no path exists, otherwise the feature's state after
   *   re-opening
   */
  reload: (options?: PanelRequestOptions) => Promise<TDefaults | false>

  /** Creates a full URL object for the current path and query. */
  url: () => URL
}
// #endregion

// #region Modal

/**
 * Actions a response asks the Panel to take; `panel.act()` runs them.
 * @source panel/src/panel/panel.ts
 * @source src/Panel/Response/JsonResponse.php
 */
export interface PanelResponseActions {
  /** Global events to emit, each with the response as payload. */
  event?: string | string[]
  /** Text of the success notification. */
  message?: string
  redirect?: string | { url: string; options?: PanelRequestOptions } | null
  /**
   * Whether to reload the view, or its reload options, when no `redirect` is
   * set.
   */
  reload?: boolean | PanelRequestOptions
}

/**
 * @source panel/src/panel/modal.ts
 * @source src/Panel/Response/DialogResponse.php
 * @source src/Panel/Response/DrawerResponse.php
 */
export interface PanelModalSubmitResponse extends PanelResponseActions {
  /** Whether to emit the global `"success"` event, `true` when omitted. */
  emit?: boolean
  /** URL to navigate to, taking precedence over `redirect`. */
  route?: PanelResponseActions['redirect']
  /**
   * Whether to reload the view, or its reload options, when neither `route`
   * nor `redirect` is set, `true` when omitted.
   */
  reload?: boolean | PanelRequestOptions
  [key: string]: any
}

/**
 * @source panel/src/panel/modal.ts
 */
export interface PanelModalDefaults extends PanelFeatureDefaults {
  /**
   * ID that tells nested modals apart, generated when the state brings none.
   */
  id: string | null
}

/**
 * @source panel/src/panel/modal.ts
 */
export interface PanelModalListeners {
  cancel: () => Promise<void>
  close: (id?: string | true) => Promise<void>
  input: (value: Record<string, any>) => void
  submit: (value?: Record<string, any>, options?: PanelRequestOptions) => Promise<any>
  success: (response: PanelModalSubmitResponse | string) => any
  [key: string]: ((...args: any[]) => any) | undefined
}

/**
 * Feature shown as an overlay, such as `panel.dialog` and `panel.drawer`.
 *
 * @example
 * ```ts
 * // Open a dialog
 * await panel.dialog.open("pages/create", {
 *   on: {
 *     submit: (value) => console.log("Created:", value)
 *   }
 * });
 *
 * // Go back to a stored drawer
 * panel.drawer.goTo("previous-drawer-id");
 * ```
 *
 * @source panel/src/panel/modal.ts
 * @source panel/src/helpers/focus.ts
 * @source panel/src/panel/panel.ts
 */
export interface PanelModal<TDefaults extends PanelModalDefaults = PanelModalDefaults>
  extends PanelFeature<TDefaults>, PanelModalDefaults {
  isOpen: boolean

  /** State snapshots of nested modals, for back navigation. */
  history: PanelHistory<TDefaults & { id: string }>

  /** Form value, read from `props.value`, or an empty object when unset. */
  readonly value: Record<string, any>

  /** Cancels the modal by emitting `"cancel"` and closing. */
  cancel: () => Promise<void>

  /**
   * Closes the modal and reopens the previous one when the history holds
   * one. An `id` other than the current modal's does nothing. The `close`
   * listener runs only once no modal remains, the `closed` listener in both
   * cases.
   *
   * @param id - ID of the modal to close, or `true` to close all nested modals
   */
  close: (id?: string | true) => Promise<void>

  /**
   * Focuses the given input, else the first autofocus element, input, or
   * button in the modal. Without `input`, keeps focus that is already
   * inside the modal.
   *
   * @param input - Input name to focus
   */
  focus: (input?: string) => void

  /**
   * Navigates to a modal in history.
   *
   * @param id - Milestone ID
   */
  goTo: (id: string) => void

  /**
   * Updates the form value and emits the `"input"` event.
   * Ignored while the modal is closed.
   */
  input: (value: Record<string, any>) => void

  /** Returns the listeners to bind on the modal component via `v-on`. */
  listeners: () => PanelModalListeners

  /**
   * Closes the current notification on first open and marks the modal
   * as open once a component is set.
   *
   * @param options - Request options, or a function to register as the `submit` listener
   */
  open: (
    modal: string | URL | Partial<TDefaults>,
    options?: PanelRequestOptions | PanelEventCallback,
  ) => Promise<TDefaults>

  /**
   * Reloads the modal by closing it and re-opening its current URL.
   *
   * @returns `false` if no path exists, otherwise the `open()` result
   */
  reload: (options?: PanelRequestOptions) => Promise<TDefaults | false>

  /**
   * Submits the modal form to the `submit` listener if one is registered,
   * otherwise as a POST request to the modal's path. Does nothing while
   * loading.
   *
   * @param value - Form value (default: `props.value`)
   * @returns The `submit` listener's result if one is registered, `false` if
   *   the request fails, otherwise the `success()` result; `undefined` while
   *   loading or when closing without a path
   */
  submit: (value?: Record<string, any>, options?: PanelRequestOptions) => Promise<any>

  /**
   * Handles the submit response: closes the modal, shows the success
   * notification, emits the response's events, then redirects or reloads
   * the view. A registered `success` listener replaces all of this.
   *
   * @returns The `success` listener's result if one is registered, otherwise
   *   the response, a string message wrapped as `{ message }`
   */
  success: (success: PanelModalSubmitResponse | string) => any
}
// #endregion

// #region History

/**
 * Modal state saved in the history.
 * @source panel/src/helpers/history.ts
 */
export interface PanelHistoryMilestone {
  id: string
  [key: string]: any
}

/**
 * Navigation history of nested dialogs and drawers, each milestone a
 * complete state snapshot.
 *
 * @example
 * ```ts
 * // Navigate back in drawer history
 * const previous = panel.drawer.history.at(-2);
 * if (previous) {
 *   panel.drawer.goTo(previous.id);
 * }
 * ```
 *
 * @source panel/src/helpers/history.ts
 */
export interface PanelHistory<TMilestone extends { id: string } = PanelHistoryMilestone> {
  milestones: TMilestone[]

  /**
   * Adds a state to history. A state whose `id` is already stored is
   * ignored, unless `replace` is `true`.
   *
   * @param replace - If `true`, replaces the last milestone instead of adding
   * @throws Error if state has no `id`
   */
  add: (state: TMilestone, replace?: boolean) => void

  /**
   * Returns the milestone at an index, or `undefined`. Negative indices
   * count from the end, `-1` being the last.
   */
  at: (index: number) => TMilestone | undefined

  clear: () => void

  /**
   * Returns all milestones when `id` is `null` or omitted, otherwise the
   * milestone with that ID, or `undefined` if none matches.
   */
  get: (id?: string | null) => TMilestone | TMilestone[] | undefined

  /**
   * Navigates to a milestone, removing all items after it.
   *
   * @param id - Milestone ID to navigate to
   * @returns The milestone, or `undefined` if not found
   */
  goto: (id: string) => TMilestone | undefined

  has: (id: string) => boolean

  /**
   * Returns `true` when more than one milestone is stored.
   */
  hasPrevious: () => boolean

  /**
   * Returns the array index of the milestone with the given ID, or `-1` if
   * not found.
   */
  index: (id: string) => number

  isEmpty: () => boolean

  last: () => TMilestone | undefined

  /**
   * Removes the milestone with the given ID, or the last one when `id` is
   * `null` or omitted.
   *
   * @returns Updated milestones array
   */
  remove: (id?: string | null) => TMilestone[]

  /** Removes the last milestone and returns the remaining ones. */
  removeLast: () => TMilestone[]

  /** Replaces the milestone at an index; `-1` replaces the last one. */
  replace: (index: number, state: TMilestone) => void
}
// #endregion

// #region Request Options

/**
 * @source panel/src/panel/request.ts
 * @source panel/src/panel/feature.ts
 * @source panel/src/panel/panel.ts
 * @source panel/src/helpers/url.ts
 * @source src/Panel/State.php
 */
export interface PanelRequestOptions extends Omit<RequestInit, 'body' | 'headers' | 'referrer'> {
  headers?: Record<string, string>
  /**
   * Request body. Forms, `FormData`, and objects are sent as JSON;
   * strings are sent as-is.
   */
  body?: string | FormData | HTMLFormElement | Record<string, any> | null
  /**
   * Query parameters. Nested objects become `parent[child]` keys; `null`
   * removes the param, even one already in the URL.
   */
  query?: Record<string, any>
  /** If `true`, `load()` skips setting the feature's `isLoading` state. */
  silent?: boolean
  on?: PanelEventListenerMap
  /**
   * Content language code sent as the `x-language` header, the browser tab's
   * current content language when omitted; an empty value omits the header.
   */
  language?: string | null
  /**
   * CSRF token sent as the `x-csrf` header.
   * The system token when omitted; `false` omits the header.
   */
  csrf?: string | false
  /**
   * Globals to add to the response, sent as the `x-panel-globals` header:
   * `config`, `system`, `translation`, or `urls`; other names are ignored.
   * Arrays are joined with commas; strings are forwarded as-is.
   */
  globals?: string | string[]
  /**
   * Referrer path sent as the `x-panel-referrer` header.
   * The current view path when omitted; `false` omits the header.
   */
  referrer?: string | false
  /**
   * Interface translation code sent as the `x-panel-translation` header, the
   * current interface translation when omitted; an empty value omits the
   * header. When it differs from the user's interface language, the response
   * adds the `translation` global.
   */
  translation?: string | null
  /**
   * If `true`, sends the request to a third-party URL without the Panel's
   * headers, adding a JSON `content-type` only when a body is sent. A failed
   * request throws but does not mark the Panel offline.
   */
  external?: boolean
}

/**
 * @source panel/src/panel/feature.ts
 */
export interface PanelRefreshOptions extends PanelRequestOptions {
  /** URL to refresh from, the current URL when omitted. */
  url?: string | URL
}
// #endregion

// #region Context & Notification Types

/**
 * Layer that is currently active: the open dialog, else the open drawer, else
 * the view. Decides where notifications appear and which global event the
 * save shortcut emits: `view.save`, `dialog.save`, or `drawer.save`.
 * @source panel/src/panel/panel.ts
 * @source panel/src/panel/notification.ts
 * @source panel/src/panel/events.ts
 * @source panel/src/components/View/Notifications.vue
 * @source panel/src/components/Dialogs/Elements/Notification.vue
 * @source panel/src/components/Drawers/Elements/Notification.vue
 */
export type PanelContext = 'view' | 'dialog' | 'drawer'

/**
 * Notification type, which decides behavior and persistence. The `success()`
 * and `info()` shortcuts set `theme` and `icon` instead of a type.
 * - `error`: Operation failed, persists until dismissed unless a `timeout`
 *   is passed. In view context only `error()` shows it, as a dialog.
 * - `fatal`: Critical error, displayed in an isolated iframe.
 * @source panel/src/panel/notification.ts
 * @source panel/src/components/View/Notifications.vue
 * @source panel/src/components/Misc/Fatal.vue
 */
export type NotificationType = 'error' | 'fatal'

/**
 * Visual theme for notifications.
 * - `positive`: Green, for success.
 * - `negative`: Red, for errors.
 * - `notice`: Orange, for an outcome needing attention that is not an error.
 * - `warning`: Yellow, for a risky action.
 * - `info`: Blue, for information.
 * - `love`: Pink, for licensing prompts.
 * - `passive`: Gray, for muted, secondary content.
 * - `text`: White, for plain, unstyled content.
 *
 * Any other string is accepted too: plain color names (`red`, `green`, …) and
 * suffixed variants such as `positive-icon` are styled as well.
 * @source panel/src/panel/notification.ts
 * @source panel/src/styles/utilities/theme.css
 */
export type NotificationTheme =
  | 'positive'
  | 'negative'
  | 'notice'
  | 'warning'
  | 'info'
  | 'love'
  | 'passive'
  | 'text'
  | (string & {})
// #endregion
