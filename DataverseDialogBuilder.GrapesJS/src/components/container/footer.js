import { createRegionComponent } from './baseContainer';

export default () => createRegionComponent({
    type: 'FooterComponent',
    className: 'DDBFooter',
    name: 'Footer',
    xmlTag: 'footer',
    removable: true,
    draggable: true,
    droppable: '.DDBButton',
    defaultVisible: true,
    wrapInRow: true,
});
