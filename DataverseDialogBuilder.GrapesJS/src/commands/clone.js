import { v4 as uuidv4 } from 'uuid';
import Helper from '../helper';
import * as Crm from '../crm';

const GUID_REGEX = /^\{?[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\}?$/;

function isGuidString(value) {
    return typeof value === 'string' && GUID_REGEX.test(value.trim());
}

function suggestCloneNames(logicalName, description) {
    const rawName = Helper.toString(logicalName).trim().toLowerCase();
    let suggestedName;
    if (!rawName) {
        suggestedName = 'new_dialog_copy';
    } else {
        const prefixed = rawName.includes('_') ? rawName : `new_${rawName}`;
        suggestedName = prefixed.endsWith('_copy') ? `${prefixed}_2` : `${prefixed}_copy`;
    }

    const rawDesc = Helper.toString(description).trim();
    const suggestedDescription = rawDesc ? `${rawDesc} (Copy)` : 'Cloned Dialog';
    return { logicalname: suggestedName, description: suggestedDescription };
}

function validateCloneInput(newLogicalName, newDescription, currentLogicalName) {
    const normalizedName = Helper.toString(newLogicalName).trim().toLowerCase();
    const trimmedDesc = Helper.toString(newDescription).trim();
    if (!Helper.isLogicalName(normalizedName)) {
        return {
            valid: false,
            error: 'Logical Name must start with a letter, include a publisher prefix (e.g. new_my_dialog), and contain only lowercase letters, numbers, and underscores.',
        };
    }
    if (normalizedName === Helper.toString(currentLogicalName).trim().toLowerCase()) {
        return {
            valid: false,
            error: 'New Logical Name must be different from the current dialog.',
        };
    }
    if (!trimmedDesc) {
        return {
            valid: false,
            error: 'Description is required.',
        };
    }
    return { valid: true, logicalname: normalizedName, description: trimmedDesc };
}

function remapRawControlDescription(rawXml, oldUid, newUid) {
    if (Helper.isEmpty(rawXml) || Helper.isEmpty(oldUid) || Helper.isEmpty(newUid)) return rawXml;
    const cleanOld = Helper.cleanGUID(oldUid);
    const cleanNew = Helper.cleanGUID(newUid).toUpperCase();
    const escapedOld = cleanOld.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    return String(rawXml).replace(new RegExp(escapedOld, 'gi'), cleanNew);
}

function collectAllComponents(editor) {
    const all = [];
    const visit = (comp) => {
        if (!comp) return;
        all.push(comp);
        const children = typeof comp.components === 'function' ? comp.components() : [];
        children.forEach((child) => visit(child));
    };
    const roots = editor?.getComponents?.() || [];
    roots.forEach((root) => visit(root));
    return all;
}

function cloneDialogInEditor(editor, { logicalname, description }, createGuid = () => uuidv4().toUpperCase()) {
    const all = collectAllComponents(editor);
    const eventIdMap = new Map();
    let regeneratedIds = 0;
    let remappedEvents = 0;

    // Pass 1: regenerate EventComponent uniqueid values and build remap table
    all.forEach((comp) => {
        if (!comp.is?.('EventComponent')) return;
        const attr = comp.getAttributes?.() || {};
        const oldUid = Helper.cleanGUID(attr.uniqueid).toUpperCase();
        const newUid = createGuid();
        if (oldUid) {
            eventIdMap.set(oldUid, newUid);
        }
        comp.addAttributes?.({ uniqueid: newUid });
        regeneratedIds += 1;
    });

    // Pass 2: regenerate container/control GUIDs and remap event/controlDescription references
    all.forEach((comp) => {
        if (comp.is?.('EventComponent')) return;
        const attr = comp.getAttributes?.() || {};
        const updates = {};

        if (isGuidString(attr.id)) {
            updates.id = createGuid();
            regeneratedIds += 1;
        }
        if (isGuidString(attr.uniqueid)) {
            const newUid = createGuid();
            updates.uniqueid = newUid;
            regeneratedIds += 1;
            if (!Helper.isEmpty(attr.control_description)) {
                updates.control_description = remapRawControlDescription(attr.control_description, attr.uniqueid, newUid);
            }
        }
        if (!Helper.isEmpty(attr.eventid)) {
            const oldEventKey = Helper.cleanGUID(attr.eventid).toUpperCase();
            if (eventIdMap.has(oldEventKey)) {
                updates.eventid = eventIdMap.get(oldEventKey);
                remappedEvents += 1;
            }
        }

        if (Object.keys(updates).length > 0) {
            comp.addAttributes?.(updates);
        }
    });

    const metadataComp = all.find((c) => c.attributes?.type === 'MetadataComponent');
    if (metadataComp) {
        metadataComp.addAttributes?.({ logicalname, description, createonly: '1' });
        metadataComp.getTrait?.('logicalname')?.setValue?.(logicalname);
        metadataComp.getTrait?.('description')?.setValue?.(description);
        metadataComp.view?.render?.();
        editor.select?.(metadataComp);
    }

    return {
        logicalname,
        description,
        regeneratedIds,
        remappedEvents,
    };
}

export default function registerCloneCommand(editor) {
    editor.Commands.add('command_clone', {
        run(ed, sender) {
            const metadataComp = ed.getComponents().find((c) => c.attributes?.type === 'MetadataComponent');
            if (!metadataComp) {
                Crm.ShowAlert('Metadata component not found.');
                sender?.set?.('active', false);
                setTimeout(() => { ed.stopCommand('command_clone'); }, 1);
                return;
            }

            const currentAttr = metadataComp.getAttributes?.() || {};
            const suggested = suggestCloneNames(currentAttr.logicalname, currentAttr.description);

            const container = document.createElement('div');
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.gap = '10px';

            const info = document.createElement('div');
            info.textContent = `Clone "${Helper.toString(currentAttr.logicalname) || 'current dialog'}" with fresh GUIDs so you can Save & Publish it as a new unmanaged dialog.`;

            const nameLabel = document.createElement('label');
            nameLabel.textContent = 'New Logical Name (*)';
            const nameInput = document.createElement('input');
            nameInput.type = 'text';
            nameInput.value = suggested.logicalname;
            nameInput.style.width = '100%';
            nameInput.style.boxSizing = 'border-box';
            nameInput.setAttribute('aria-label', 'New Logical Name');

            const descLabel = document.createElement('label');
            descLabel.textContent = 'New Description (*)';
            const descInput = document.createElement('input');
            descInput.type = 'text';
            descInput.value = suggested.description;
            descInput.style.width = '100%';
            descInput.style.boxSizing = 'border-box';
            descInput.setAttribute('aria-label', 'New Description');

            const errorEl = document.createElement('div');
            errorEl.style.color = '#ff6b6b';
            errorEl.style.minHeight = '18px';

            const actions = document.createElement('div');
            actions.style.display = 'flex';
            actions.style.justifyContent = 'flex-end';
            actions.style.gap = '8px';

            const btnCancel = document.createElement('button');
            btnCancel.type = 'button';
            btnCancel.textContent = 'Cancel';
            btnCancel.className = 'gjs-btn-prim';
            btnCancel.style.opacity = '0.7';

            const btnClone = document.createElement('button');
            btnClone.type = 'button';
            btnClone.textContent = 'Clone Dialog';
            btnClone.className = 'gjs-btn-prim';

            btnCancel.addEventListener('click', () => {
                ed.Modal.close();
            });

            btnClone.addEventListener('click', () => {
                const check = validateCloneInput(nameInput.value, descInput.value, currentAttr.logicalname);
                if (!check.valid) {
                    errorEl.textContent = check.error;
                    return;
                }
                const result = cloneDialogInEditor(ed, check);
                ed.Modal.close();
                Crm.ShowAlert(
                    `Cloned to '${result.logicalname}' (${result.regeneratedIds} GUIDs regenerated). Click Save & Publish to create the new dialog.`
                );
            });

            actions.appendChild(btnCancel);
            actions.appendChild(btnClone);

            container.appendChild(info);
            container.appendChild(nameLabel);
            container.appendChild(nameInput);
            container.appendChild(descLabel);
            container.appendChild(descInput);
            container.appendChild(errorEl);
            container.appendChild(actions);

            ed.Modal
                .open({
                    title: 'Save As / Clone Dialog',
                    content: container,
                })
                .onceClose(() => {
                    sender?.set?.('active', false);
                    ed.stopCommand('command_clone');
                });
        },
        stop(ed) {
            ed.Panels.getButton('options', 'button_clone')?.set('active', false);
            ed.Modal.close();
        },
    });
}

export {
    isGuidString,
    suggestCloneNames,
    validateCloneInput,
    remapRawControlDescription,
    collectAllComponents,
    cloneDialogInEditor,
};
