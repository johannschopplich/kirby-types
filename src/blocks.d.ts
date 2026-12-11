/**
 * Languages the code block offers.
 * @source config/blocks/code/code.yml
 */
export type KirbyCodeLanguage =
  | 'bash'
  | 'basic'
  | 'c'
  | 'clojure'
  | 'cpp'
  | 'csharp'
  | 'css'
  | 'diff'
  | 'elixir'
  | 'elm'
  | 'erlang'
  | 'go'
  | 'graphql'
  | 'haskell'
  | 'html'
  | 'java'
  | 'js'
  | 'json'
  | 'latext'
  | 'less'
  | 'lisp'
  | 'lua'
  | 'makefile'
  | 'markdown'
  | 'markup'
  | 'objectivec'
  | 'pascal'
  | 'perl'
  | 'php'
  | 'text'
  | 'python'
  | 'r'
  | 'ruby'
  | 'rust'
  | 'sass'
  | 'scss'
  | 'shell'
  | 'sql'
  | 'swift'
  | 'typescript'
  | 'vbnet'
  | 'xml'
  | 'yaml'

type StoredToggle = boolean | 'true' | 'false'

/**
 * Content shape of each default block type, keyed by type name. Toggles hold
 * `"true"` or `"false"` strings as stored and read through the API or KQL,
 * and booleans in the Panel's form values.
 *
 * @example
 * ```ts
 * // Access content type for a specific block
 * type CodeContent = KirbyDefaultBlocks["code"];
 * // Result: { code: string; language: KirbyCodeLanguage | "" | (string & {}) }
 * ```
 *
 * @source config/blocks/code/code.yml
 * @source config/blocks/gallery/gallery.yml
 * @source config/blocks/heading/heading.yml
 * @source config/blocks/image/image.yml
 * @source config/blocks/line/line.yml
 * @source config/blocks/list/list.yml
 * @source config/blocks/markdown/markdown.yml
 * @source config/blocks/quote/quote.yml
 * @source config/blocks/table/table.yml
 * @source config/blocks/text/text.yml
 * @source config/blocks/video/video.yml
 * @source panel/src/components/Forms/Blocks/Types/Table.vue
 * @source src/Cms/Blocks.php
 * @source src/Cms/Fieldsets.php
 * @source src/Form/Field/BlocksField.php
 * @source src/Form/Field/ModelPickerField.php
 * @source src/Form/Field/OptionField.php
 * @source src/Form/Field/ToggleField.php
 * @source src/Form/Fields.php
 * @source src/Parsley/Schema/Blocks.php
 */
export interface KirbyDefaultBlocks {
  code: {
    code: string
    /** Language key, `""` for none, or any `language-*` class suffix of parsed HTML. */
    language: KirbyCodeLanguage | '' | (string & {})
  }

  gallery: {
    images: string[]
    caption: string
    ratio: string
    crop: StoredToggle
  }

  heading: {
    /** Heading tag, or `""` for content saved without a level. */
    level: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | ''
    text: string
    /** Anchor ID of a heading pasted or parsed from HTML with an `id` attribute. */
    id?: string
  }

  /** Kirby image file or external image URL, discriminated by `location`. */
  image:
    | {
        /** Internal Kirby image file. */
        location: 'kirby'
        /** File references. */
        image: string[]
        alt: string
        /** Caption, may contain inline HTML. */
        caption: string
        /** URL the image links to. */
        link: string
        /** Aspect ratio, such as `"16/9"` or `"1/1"`, or `""` for auto. */
        ratio: string
        /** Whether to crop the image to fit the ratio. */
        crop: StoredToggle
      }
    | {
        /** External image. */
        location: 'web'
        src: string | null
        alt: string | null
        /** Caption, may contain inline HTML. */
        caption: string | null
        /** URL the image links to. */
        link: string | null
        /** Aspect ratio, such as `"16/9"` or `"1/1"`, or `""` for auto. Missing for parsed HTML. */
        ratio?: string
        /** Whether to crop the image to fit the ratio. Missing for parsed HTML. */
        crop?: StoredToggle
      }

  /** Horizontal divider with no content fields. */
  line: Record<string, never> | []

  /** Bulleted or numbered list. */
  list: {
    text: string
  }

  markdown: {
    text: string
  }

  quote: {
    text: string
    /** Citation, `null` for HTML parsed without a `<footer>`. */
    citation: string | null
  }

  /**
   * Table block, not offered by default, whose content follows the blueprint
   * that extends it, typically a `rows` structure.
   */
  table: Record<string, any>

  /** Rich text from a WYSIWYG editor. */
  text: {
    text: string
  }

  /** Kirby video file or external video URL, discriminated by `location`. */
  video:
    | {
        /** External video source, `""` for pasted HTML, missing for parsed HTML. */
        location?: 'web' | ''
        /** External video URL (YouTube, Vimeo, etc.). */
        url: string
        /** Caption, may contain inline HTML. */
        caption: string | null
      }
    | {
        /** Internal Kirby video file. */
        location: 'kirby'
        /** File references. */
        video: string[]
        /** Poster image file references. */
        poster: string[]
        /** Caption, may contain inline HTML. */
        caption: string
        autoplay: StoredToggle
        muted: StoredToggle
        loop: StoredToggle
        controls: StoredToggle
        preload: 'auto' | 'metadata' | 'none' | ''
      }
}

/**
 * Block from a blocks or layout field, its content typed by the block type.
 * Without type arguments, any block.
 *
 * @typeParam T - Block type name
 * @typeParam U - Custom content shape with lowercase keys, overriding the default content of `T`
 *
 * @example
 * ```ts
 * // Using a default block type
 * const textBlock: KirbyBlock<"text"> = {
 *   id: "abc123",
 *   type: "text",
 *   isHidden: false,
 *   content: { text: "Hello world" }
 * };
 *
 * // Using a custom block type
 * const customBlock: KirbyBlock<"hero", { title: string; image: string }> = {
 *   id: "def456",
 *   type: "hero",
 *   isHidden: false,
 *   content: { title: "Welcome", image: "hero.jpg" }
 * };
 * ```
 *
 * @source src/Cms/Block.php
 * @source src/Cms/Blocks.php
 * @source src/Cms/Item.php
 * @source src/Content/Content.php
 * @source src/Content/FieldMethods.php
 */
export interface KirbyBlock<
  T extends string = string,
  U extends Record<string, any> = T extends keyof KirbyDefaultBlocks
    ? KirbyDefaultBlocks[T]
    : Record<string, any>,
> {
  /**
   * Content fields: `U` if given, else the default content of `T`, else any
   * fields.
   */
  content: U
  /** UUID v4. */
  id: string
  /**
   * `true` for a block hidden in the Panel. `toBlocks` drops hidden blocks; the
   * raw field value keeps them.
   */
  isHidden: boolean
  type: T
}

/**
 * @example
 * ```ts
 * function isDefaultBlock(type: string): type is KirbyDefaultBlockType {
 *   return ["code", "gallery", "heading", "image", "line", "list", "markdown", "quote", "table", "text", "video"].includes(type);
 * }
 * ```
 */
export type KirbyDefaultBlockType = keyof KirbyDefaultBlocks

/**
 * Any default block, discriminated by `type`, so checking `type` narrows
 * `content`.
 *
 * @example
 * ```ts
 * function headingLevel(block: KirbyDefaultBlock) {
 *   return block.type === "heading" ? block.content.level : undefined;
 * }
 * ```
 */
export type KirbyDefaultBlock = {
  [K in KirbyDefaultBlockType]: KirbyBlock<K>
}[KirbyDefaultBlockType]
