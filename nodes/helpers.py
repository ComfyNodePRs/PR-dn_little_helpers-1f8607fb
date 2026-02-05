class DNLHBooleanToOther:
	def __init__(self):
		pass

	@classmethod
	def INPUT_TYPES(cls):
		return {
			"required": {
				"boolean": ("BOOLEAN", {"default": False, "tooltip": "The boolean you want to convert"}),
				"plus_one": ("BOOLEAN", {"default": False, "tooltip": "Adds 1 to the INT output. Useful for selectors that start on 1. (false = 1, true = 2)"}),
			},
		}

	RETURN_TYPES = ("INT", "STRING", "BOOLEAN",)
	FUNCTION = "return_value"
	CATEGORY = "DNLH_Nodes"

	def return_value(self, boolean, plus_one):
		return (2 if plus_one else 1, "True", True) if boolean else (1 if plus_one else 0, "False", False)

	@classmethod
	def IS_CHANGED(cls, boolean, plus_one):
		return boolean, plus_one


class DNLHIsGroupActive:
	def __init__(self):
		pass

	@classmethod
	def INPUT_TYPES(cls):
		return {
			"required": {
				"group_active": ("BOOLEAN", {"default": False}),
			},
		}

	RETURN_TYPES = ("BOOLEAN",)
	RETURN_NAMES = ("active?",)
	FUNCTION = "return_value"
	CATEGORY = "DNLH_Nodes"

	def return_value(self, group_active):
		return (group_active,)

	@classmethod
	def IS_CHANGED(cls, group_active):
		return (group_active,)
