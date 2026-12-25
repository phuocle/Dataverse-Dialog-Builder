import { createCollectionComponent } from './baseContainer';

export default () => createCollectionComponent({
    type: 'SectionsComponent',
    className: 'DDBSections',
    name: 'Sections',
    xmlTag: 'columns',
    draggable: '.DDBTab',
    droppable: '.DDBSection',
    extraDefaults: { highlightable: false, selectable: true },
});
