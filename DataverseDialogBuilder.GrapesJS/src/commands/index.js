import registerCodeCommand from './code';
import registerMiscCommands from './misc';
import registerOpenCommand from './open';
import registerDemoCommand from './demo';
import registerSavePublishCommand from './savePublish';
import registerPreviewCommand from './preview';
import registerSnippetCommand from './snippet';
import registerCloneCommand from './clone';

export default (editor, opts = {}) => {
    registerCodeCommand(editor, opts);
    registerMiscCommands(editor, opts);
    registerOpenCommand(editor, opts);
    registerDemoCommand(editor, opts);
    registerSavePublishCommand(editor, opts);
    registerPreviewCommand(editor, opts);
    registerSnippetCommand(editor, opts);
    registerCloneCommand(editor, opts);
};
