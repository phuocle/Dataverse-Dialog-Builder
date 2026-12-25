import { vi } from 'vitest';
import loadBlocks from '../src/blocks';
import loadComponents from '../src/components';

/**
 * Lightweight, DOM-backed GrapesJS Editor mock for fast unit & round-trip tests.
 * Parses HTML with DOMParser, matches registered DDB component types via `isComponent`,
 * and binds `model` methods (`toFormXml`, `init`, etc.) + `view.onRender`.
 */
export function createMockEditor(options = {}) {
    const blocks = new Map();
    const commands = new Map();
    const panelButtons = new Map();
    const componentTypes = new Map();
    const listeners = new Map();
    const traitsRegistry = new Map();

    let selectedComponent = null;
    let modalCloseCb = null;
    let modalChangeOpenCb = null;

    const matchType = (el) => {
        for (const [name, def] of componentTypes.entries()) {
            const isComp = def?.isComponent;
            if (typeof isComp === 'function') {
                const res = isComp(el);
                if (res && res.type) return res.type;
                if (res === true) return name;
            }
        }
        return 'default';
    };

    const makeTraitObj = (traitDef) => {
        const state = { ...traitDef };
        return {
            ...state,
            attributes: state,
            el: document.createElement('div'),
            get: (k) => state[k],
            set: (k, v) => {
                if (typeof k === 'object') Object.assign(state, k);
                else state[k] = v;
            },
            getValue: () => state.value ?? '',
            setValue: (v) => { state.value = v; },
        };
    };

    const createComponentFromElement = (el, parentComp = null) => {
        const typeName = matchType(el);
        const typeDef = componentTypes.get(typeName) || {};
        const modelDef = typeDef.model || {};
        const viewDef = typeDef.view || {};
        const defaults = typeof modelDef.defaults === 'function' ? modelDef.defaults() : (modelDef.defaults || {});

        const attrs = { ...(defaults.attributes || {}) };
        for (let i = 0; i < el.attributes.length; i++) {
            const a = el.attributes[i];
            if (a.name !== 'class') {
                attrs[a.name] = a.value;
            }
        }

        const classes = new Set(Array.from(el.classList || []));
        (defaults.classes || []).forEach((c) => classes.add(c));

        const traitsList = (defaults.traits || []).map((t) => makeTraitObj(typeof t === 'string' ? { name: t } : t));
        const traitsCollection = {
            _items: traitsList,
            where: (filter) => traitsList.filter((t) => Object.entries(filter).every(([k, v]) => t.attributes[k] === v)),
            forEach: (fn) => traitsList.forEach(fn),
            map: (fn) => traitsList.map(fn),
        };

        const childComponents = [];
        const compEvents = new Map();
        const props = {
            toolbar: [],
            ...defaults,
            type: typeName,
            attributes: attrs,
            traits: traitsCollection,
            content: el.childElementCount === 0 ? el.innerHTML : '',
        };

        const comp = {
            attributes: props,
            _parent: parentComp,
            _el: el,
            is: (t) => props.type === t,
            get: (k) => (k === 'traits' ? traitsCollection : props[k]),
            set: (k, v) => {
                if (typeof k === 'object') Object.assign(props, k);
                else props[k] = v;
            },
            getAttributes: () => attrs,
            setAttributes: (next) => {
                Object.keys(attrs).forEach((k) => delete attrs[k]);
                Object.assign(attrs, next);
            },
            addAttributes: (next) => {
                Object.assign(attrs, next);
            },
            getClasses: () => Array.from(classes),
            setClass: (cls) => {
                classes.clear();
                const list = Array.isArray(cls) ? cls : String(cls || '').split(/\s+/).filter(Boolean);
                list.forEach((c) => classes.add(c));
                el.className = Array.from(classes).join(' ');
            },
            addClass: (cls) => {
                String(cls || '').split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
                el.className = Array.from(classes).join(' ');
            },
            getTrait: (name) => traitsList.find((t) => t.attributes.name === name),
            addTrait: (t, opts) => {
                const items = Array.isArray(t) ? t : [t];
                const at = opts?.at;
                items.forEach((item, i) => {
                    const obj = makeTraitObj(typeof item === 'string' ? { name: item } : item);
                    if (typeof at === 'number') traitsList.splice(at + i, 0, obj);
                    else traitsList.push(obj);
                });
            },
            removeTrait: (name) => {
                const names = Array.isArray(name) ? name : [name];
                for (let i = traitsList.length - 1; i >= 0; i--) {
                    if (names.includes(traitsList[i].attributes.name)) traitsList.splice(i, 1);
                }
            },
            on: (ev, fn) => {
                if (!compEvents.has(ev)) compEvents.set(ev, []);
                compEvents.get(ev).push(fn);
            },
            listenTo: (_target, ev, fn) => {
                if (!compEvents.has(ev)) compEvents.set(ev, []);
                compEvents.get(ev).push(fn);
            },
            trigger: (ev, ...args) => {
                (compEvents.get(ev) || []).forEach((fn) => fn.apply(comp, args));
            },
            parent: () => comp._parent,
            remove: () => {
                if (comp._parent) {
                    const arr = comp._parent._children;
                    const idx = arr.indexOf(comp);
                    if (idx >= 0) arr.splice(idx, 1);
                }
            },
            _children: childComponents,
            components: (html) => {
                if (typeof html === 'string') {
                    childComponents.length = 0;
                    if (html.trim()) comp.append(html);
                    return childComponents;
                }
                const arr = childComponents;
                arr.at = (idx) => arr[idx];
                return arr;
            },
            append: (html, opts) => {
                const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
                const created = [];
                Array.from(doc.body.children).forEach((childEl) => {
                    const childComp = createComponentFromElement(childEl, comp);
                    if (opts && typeof opts.at === 'number') {
                        childComponents.splice(opts.at, 0, childComp);
                    } else {
                        childComponents.push(childComp);
                    }
                    created.push(childComp);
                });
                return created;
            },
            find: (selector) => {
                const cls = selector.startsWith('.') ? selector.slice(1) : null;
                const tag = !cls ? selector.toLowerCase() : null;
                const out = [];
                const walk = (node) => {
                    node._children.forEach((ch) => {
                        if ((cls && ch.getClasses().includes(cls)) || (tag && ch._el.tagName.toLowerCase() === tag)) {
                            out.push(ch);
                        }
                        walk(ch);
                    });
                };
                walk(comp);
                return out;
            },
            findType: (typeNameToFind) => {
                const out = [];
                const walk = (node) => {
                    node._children.forEach((ch) => {
                        if (ch.attributes.type === typeNameToFind) {
                            out.push(ch);
                        }
                        walk(ch);
                    });
                };
                walk(comp);
                return out;
            },
            onAll: (cb) => {
                const walk = (node) => {
                    cb(node);
                    node._children.forEach(walk);
                };
                walk(comp);
            },
            view: {
                el,
                render: vi.fn(() => {
                    if (typeof viewDef.onRender === 'function') {
                        viewDef.onRender({ model: comp, el });
                    }
                }),
            },
        };

        // Bind custom model methods (toFormXml, changed*, etc.)
        Object.entries(modelDef).forEach(([k, v]) => {
            if (k !== 'defaults' && typeof v === 'function') {
                comp[k] = v.bind(comp);
            }
        });

        // Parse existing child elements
        Array.from(el.children).forEach((childEl) => {
            childComponents.push(createComponentFromElement(childEl, comp));
        });

        // Run init if requested
        if (options.runInit && typeof modelDef.init === 'function') {
            modelDef.init.call(comp);
        }

        return comp;
    };

    const wrapperEl = document.createElement('div');
    const wrapper = createComponentFromElement(wrapperEl, null);
    wrapper.attributes.type = 'wrapper';

    const editor = {
        getConfig: () => ({ pStylePrefix: 'gjs-' }),
        Blocks: {
            add: (id, cfg) => blocks.set(id, { id, attributes: cfg }),
            get: (id) => blocks.get(id),
        },
        BlockManager: {
            add: (id, cfg) => blocks.set(id, { id, attributes: cfg }),
            get: (id) => blocks.get(id),
        },
        Commands: {
            add: (id, def) => commands.set(id, def),
            get: (id) => commands.get(id),
        },
        Panels: {
            addPanel: vi.fn(),
            addButton: (panelId, btn) => {
                const state = { ...btn };
                const btnObj = {
                    ...state,
                    get: (k) => state[k],
                    set: (k, v) => { state[k] = v; },
                };
                panelButtons.set(`${panelId}:${btn.id}`, btnObj);
                return btnObj;
            },
            getButton: (panelId, btnId) => panelButtons.get(`${panelId}:${btnId}`),
            removeButton: vi.fn(),
        },
        Modal: {
            title: '',
            content: '',
            setTitle(t) { this.title = t; return this; },
            setContent(c) { this.content = c; return this; },
            open(opts) {
                if (opts?.title) this.title = opts.title;
                if (opts?.content) this.content = opts.content;
                return {
                    onceClose: (cb) => { modalCloseCb = cb; },
                    getModel: () => ({
                        once: (_ev, cb) => { modalChangeOpenCb = cb; },
                    }),
                };
            },
            close: vi.fn(),
            _triggerClose: () => { modalCloseCb?.(); modalChangeOpenCb?.(); },
        },
        Traits: {
            addType: (name, def) => traitsRegistry.set(name, def),
        },
        DomComponents: {
            addType: (name, def) => componentTypes.set(name, def),
            getType: (name) => componentTypes.get(name),
            getWrapper: () => wrapper,
            getComponents: () => wrapper.components(),
        },
        getWrapper: () => wrapper,
        getComponents: () => wrapper.components(),
        addComponents: (html) => wrapper.append(html),
        getHtml: () => wrapper._el.innerHTML || '<div></div>',
        select: (comp) => { selectedComponent = comp; },
        getSelected: () => selectedComponent,
        on: (ev, fn) => {
            if (!listeners.has(ev)) listeners.set(ev, []);
            listeners.get(ev).push(fn);
        },
        runCommand: (id, opts) => {
            if (id === 'core:canvas-clear') {
                wrapper._children.length = 0;
                return;
            }
            const cmd = commands.get(id);
            return cmd?.run?.(editor, opts);
        },
        stopCommand: (id) => {
            const cmd = commands.get(id);
            return cmd?.stop?.(editor);
        },
        _componentTypes: componentTypes,
        _commands: commands,
    };

    if (options.loadBlocks !== false) {
        loadBlocks(editor, {});
    }
    if (options.loadComponents !== false) {
        loadComponents(editor, {});
    }

    return editor;
}
