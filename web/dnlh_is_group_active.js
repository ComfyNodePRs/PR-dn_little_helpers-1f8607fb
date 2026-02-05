import { app } from "/scripts/app.js";

const NODE_NAME = "DNLHIsGroupActive";
const WIDGET_GROUP_ACTIVE = "group_active"
const WIDGET_GROUP_SELECTOR = "group_selector"

function syncGroupState(node) {
	let enabled = false;

	const groupName = node._group_name;
	const widget_group_selector = node.widgets?.find(i => i.name === WIDGET_GROUP_SELECTOR);
	const group = Object.values(app.graph.groups || {}).find(g => g.title === widget_group_selector.value);
	if (group && group._nodes) {
		enabled = group._nodes.some(n => n.mode == 0);
	}

	const widget_group_enabled = node.widgets?.find(i => i.name === WIDGET_GROUP_ACTIVE);
	if (widget_group_enabled){
		widget_group_enabled.value = enabled;
	}
}

app.registerExtension({
	name: "DNLH.IsGroupActive",
	nodeCreated(node) {
		if (node.comfyClass !== NODE_NAME) {return;}
		// attach the sync function to this node
		node.syncGroupState = function(n) {
			syncGroupState(n);
		};

		// patch queuePrompt once, using a flag
		if (!app._dnlhGroupSyncPatched) {
			const origQueuePrompt = app.queuePrompt;
			app.queuePrompt = async function(...args) {
				// sync all DNLHIsGroupActive nodes before workflow execution
				Object.values(app.graph._nodes || {}).forEach(node => {
					if (node.type === NODE_NAME && typeof node.syncGroupState === "function") {
						node.syncGroupState(node);
					}
				});
				return origQueuePrompt.apply(this, args);
			};
			app._dnlhGroupSyncPatched = true;
		}

		// find the group_enabled widget
		let w = node.widgets.find(w => w.name === WIDGET_GROUP_ACTIVE);
		if (w) {
			// ensure it has a value so it gets serialized
			if (w.value === undefined) w.value = false;

			w.draw = () => {};
			w.computeSize = () => [0, 0];
			node.inputs = node.inputs.filter(i => i.name !== WIDGET_GROUP_ACTIVE);
			node.serialize_widgets = true;
		}
	},
	async beforeRegisterNodeDef(nodeType, nodeData, app) {
		if (nodeData.name !== NODE_NAME) {return;}

		const origOnNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			origOnNodeCreated?.apply(this, arguments);

			// Add combo widget (not tied to INPUT_TYPES)
			this.addWidget(
				"combo",
				WIDGET_GROUP_SELECTOR,
				"",
				{},
				{ values: () => Object.values(app.graph.groups || {}).map(g => g.title) }
			);
		};
	}
});
