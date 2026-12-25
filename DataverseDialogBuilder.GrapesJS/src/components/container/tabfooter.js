import { createRegionComponent } from './baseContainer';

export default () => createRegionComponent({
    type: 'TabFooterComponent',
    className: 'DDBTabFooter',
    name: 'TabFooter',
    xmlTag: 'tabfooter',
    draggable: '.DDBTab',
    droppable: '.DDBButton',
    defaultVisible: false,
    wrapInRow: true,
});
