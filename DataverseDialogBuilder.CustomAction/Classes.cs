namespace DataverseDialogBuilder.CustomAction
{
    internal class Output
    {
        public bool ok { get; set; } = false;
        public string message { get; set; } = string.Empty;
    }

    internal class NameValue
    {
        public string Name { get; set; }
        public string Value { get; set; }
    }

    internal class Input_GetObjectTypeCode
    {
        public string entity_logical_name { get; set; }
    }

    internal class Input_GetViewId
    {
        public string entity_logical_name { get; set; }
        public string view_name { get; set; }
    }

    internal class Input_GetViewName
    {
        public string entity_logical_name { get; set; }
        public string view_id { get; set; }
    }

    internal class Input_GetLocalOptionSet
    {
        public string entity_logical_name { get; set; }
    }

    internal class Input_GetCharts
    {
        public string entity_logical_name { get; set; }
    }

    internal class Input_UpsertDialog
    {
        public string logical_name { get; set; }
        public string description { get; set; }
        public string full_description { get; set; }
        public string version { get; set; }
        public string from_xml { get; set; }
        public bool create_only { get; set; }
    }

    internal class Input_GetLocalTwoOptionSet
    {
        public string entity_logical_name { get; set; }
    }

    internal class Input_GetGlobalOptionSetValue
    {
        public string option_set_name { get; set; }
    }

    internal class Input_GetLocalOptionSetValue
    {
        public string entity_logical_name { get; set; }
        public string option_set_name { get; set; }
    }

    internal class Input_GetLocalTwoOptionSetValue
    {
        public string entity_logical_name { get; set; }
        public string option_set_name { get; set; }
    }

    internal class Input_GetVisualizationId
    {
        public string entity_logical_name { get; set; }
        public string visualization_name { get; set; }
    }
    internal class Input_IsGlobalOptionSet
    {
        public string option_set_name { get; set; }
    }

    internal class Input_ParseLocalOptionSet
    {
        public string option_set_name { get; set; }
    }

    internal class Input_GetForm
    {
        public string formid { get; set; }
    }

    internal class Input_GetCustomControls
    {
        public string data_type { get; set; }
        public string control_type { get; set; }
    }

    internal class Input_GetCustomControlManifest
    {
        public string name { get; set; }
    }

    internal class CustomControlSummary
    {
        public string id { get; set; }
        public string name { get; set; }
        public string display_name { get; set; }
        public string control_type { get; set; }
        public System.Collections.Generic.List<string> primary_types { get; set; }
    }

    internal class CustomControlProperty
    {
        public string name { get; set; }
        public string display_name { get; set; }
        public string usage { get; set; }
        public bool required { get; set; }
        public System.Collections.Generic.List<string> of_types { get; set; }
        public System.Collections.Generic.List<NameValue> enum_values { get; set; }
    }

    internal class CustomControlDataset
    {
        public string name { get; set; }
        public string display_name { get; set; }
    }

    internal class CustomControlManifestResult
    {
        public string name { get; set; }
        public string display_name { get; set; }
        public string control_type { get; set; }
        public System.Collections.Generic.List<CustomControlProperty> properties { get; set; }
        public System.Collections.Generic.List<CustomControlDataset> datasets { get; set; }
    }
}
