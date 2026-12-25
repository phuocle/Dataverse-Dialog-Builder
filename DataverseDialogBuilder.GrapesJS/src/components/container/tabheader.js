import { createRegionComponent } from './baseContainer';

export default () => createRegionComponent({
    type: 'TabHeaderComponent',
    className: 'DDBTabHeader',
    name: 'TabHeader',
    xmlTag: 'tabheader',
    draggable: '.DDBTab',
    droppable: '.DDBLabel',
    defaultVisible: false,
    wrapInRow: false,
});
