function elementToObject(el) {
    const obj = {};
    let hasAttrs = false;
    if (el.attributes && el.attributes.length > 0) {
        hasAttrs = true;
        obj.$ = {};
        for (let i = 0; i < el.attributes.length; i++) {
            const attr = el.attributes[i];
            obj.$[attr.name] = attr.value;
        }
    }

    const childElements = [];
    let textContent = '';
    for (let i = 0; i < el.childNodes.length; i++) {
        const node = el.childNodes[i];
        if (node.nodeType === 1) {
            childElements.push(node);
        } else if (node.nodeType === 3 || node.nodeType === 4) {
            textContent += node.nodeValue || '';
        }
    }
    const trimmedText = textContent.trim();

    if (childElements.length === 0) {
        if (!hasAttrs) {
            return trimmedText;
        }
        if (trimmedText.length > 0) {
            obj._ = trimmedText;
        }
        Object.defineProperty(obj, '_domNode', { value: el, enumerable: false });
        return obj;
    }

    for (let i = 0; i < childElements.length; i++) {
        const child = childElements[i];
        const tag = child.tagName.toLowerCase();
        const childVal = elementToObject(child);
        if (Object.prototype.hasOwnProperty.call(obj, tag)) {
            if (!Array.isArray(obj[tag])) {
                obj[tag] = [obj[tag]];
            }
            obj[tag].push(childVal);
        } else {
            obj[tag] = childVal;
        }
    }

    if (trimmedText.length > 0) {
        obj._ = trimmedText;
    }
    Object.defineProperty(obj, '_domNode', { value: el, enumerable: false });
    return obj;
}

export function parseXmlToObject(xmlString) {
    if (typeof xmlString !== 'string' || xmlString.trim().length === 0) {
        return {};
    }
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    const parseError = doc.getElementsByTagName('parsererror')[0];
    if (parseError) {
        throw new Error(`Invalid XML: ${parseError.textContent || 'parse error'}`);
    }
    const root = doc.documentElement;
    if (!root) return {};
    return {
        [root.tagName.toLowerCase()]: elementToObject(root),
    };
}

export function serializeXmlNode(nodeObj) {
    if (!nodeObj || !nodeObj._domNode) return '';
    return new XMLSerializer().serializeToString(nodeObj._domNode);
}

export function getChildElements(nodeObj) {
    const domNode = nodeObj?._domNode;
    if (!domNode || !domNode.childNodes) return [];
    const elements = [];
    for (let i = 0; i < domNode.childNodes.length; i++) {
        const child = domNode.childNodes[i];
        if (child.nodeType === 1) {
            elements.push(child);
        }
    }
    return elements;
}
