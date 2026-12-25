import { createRegionComponent } from './baseContainer';

export default () => createRegionComponent({
    type: 'HeaderComponent',
    className: 'DDBHeader',
    name: 'Header',
    xmlTag: 'header',
    removable: true,
    draggable: true,
    droppable: '.DDBLabel',
    defaultVisible: true,
    wrapInRow: false,
});
