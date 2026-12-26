using DataverseDialogBuilder.CustomAction;
using DataverseDialogBuilder.Shared;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Messages;
using Microsoft.Xrm.Sdk.Metadata;
using Microsoft.Xrm.Sdk.Query;
using Moq;
using System;
using System.Collections.Generic;
using Xunit;

namespace DataverseDialogBuilder.CustomAction.Tests
{
    public class ActionTests
    {
        private readonly Mock<IPluginExecutionContext> _ctx = new Mock<IPluginExecutionContext>();
        private readonly Mock<IOrganizationService> _admin = new Mock<IOrganizationService>();
        private readonly Mock<IOrganizationService> _user = new Mock<IOrganizationService>();
        private readonly Mock<ITracingService> _tracing = new Mock<ITracingService>();

        private static RetrieveEntityResponse MakeEntityResponse(string logicalName, int? objectTypeCode, AttributeMetadata[] attributes = null)
        {
            var metadata = new EntityMetadata { LogicalName = logicalName };
            if (objectTypeCode.HasValue)
            {
                typeof(EntityMetadata).GetProperty("ObjectTypeCode").SetValue(metadata, objectTypeCode.Value);
            }
            if (attributes != null)
            {
                typeof(EntityMetadata).GetProperty("Attributes").SetValue(metadata, attributes);
            }
            return new RetrieveEntityResponse
            {
                Results = new ParameterCollection { { "EntityMetadata", metadata } }
            };
        }

        private static Label MakeLabel(string text)
        {
            return new Label
            {
                UserLocalizedLabel = new LocalizedLabel(text, 1033)
            };
        }

        [Fact]
        public void GetObjectTypeCode_ReturnsCode_AndDefaultsToZeroWhenNull()
        {
            _admin.Setup(s => s.Execute(It.Is<RetrieveEntityRequest>(r => r.LogicalName == "account")))
                  .Returns(MakeEntityResponse("account", 1));
            var json = Action.GetObjectTypeCode(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"Account\"}");
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal(true, res["ok"]);
            Assert.Equal(1L, Convert.ToInt64(res["object_type_code"]));

            _admin.Setup(s => s.Execute(It.Is<RetrieveEntityRequest>(r => r.LogicalName == "custom")))
                  .Returns(MakeEntityResponse("custom", null));
            var json2 = Action.GetObjectTypeCode(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"custom\"}");
            var res2 = SimpleJson.DeserializeObject<Dictionary<string, object>>(json2);
            Assert.Equal(0L, Convert.ToInt64(res2["object_type_code"]));
        }

        [Fact]
        public void GetViewId_ReturnsBracedUppercaseGuid_OrEmptyGuidWhenNotFound()
        {
            var viewGuid = Guid.Parse("11111111-2222-3333-4444-555555555555");
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveEntityRequest>()))
                  .Returns(MakeEntityResponse("account", 1));
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<QueryExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { new Entity("savedquery", viewGuid) }));

            var json = Action.GetViewId(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\",\"view_name\":\"Active Accounts\"}");
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal("{11111111-2222-3333-4444-555555555555}", res["view_id"]);

            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<QueryExpression>()))
                  .Returns(new EntityCollection());
            var json2 = Action.GetViewId(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\",\"view_name\":\"Missing\"}");
            var res2 = SimpleJson.DeserializeObject<Dictionary<string, object>>(json2);
            Assert.Equal("{00000000-0000-0000-0000-000000000000}", res2["view_id"]);
        }

        [Fact]
        public void GetViewName_ReturnsName_AndHandlesNullOrInvalidGuidSafely()
        {
            var viewGuid = Guid.Parse("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveEntityRequest>()))
                  .Returns(MakeEntityResponse("account", 1));
            var entity = new Entity("savedquery", viewGuid);
            entity["name"] = "Active Accounts";
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<QueryExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { entity }));

            var json = Action.GetViewName(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\",\"view_id\":\"{aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee}\"}");
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal("Active Accounts", res["view_name"]);

            // Regression tests: null, empty, and malformed GUID must not throw
            foreach (var badJson in new[]
            {
                "{\"entity_logical_name\":\"account\",\"view_id\":null}",
                "{\"entity_logical_name\":\"account\",\"view_id\":\"\"}",
                "{\"entity_logical_name\":\"account\",\"view_id\":\"not-a-guid\"}"
            })
            {
                var r = SimpleJson.DeserializeObject<Dictionary<string, object>>(
                    Action.GetViewName(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, badJson));
                Assert.Equal(true, r["ok"]);
                Assert.Null(r["view_name"]);
            }
        }

        [Fact]
        public void GetVisualizationId_ReturnsBracedGuid_OrEmptyGuid()
        {
            var vizGuid = Guid.Parse("22222222-3333-4444-5555-666666666666");
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveEntityRequest>()))
                  .Returns(MakeEntityResponse("account", 1));
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<QueryExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { new Entity("savedqueryvisualization", vizGuid) }));

            var json = Action.GetVisualizationId(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\",\"visualization_name\":\"New Accounts By Month\"}");
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal("{22222222-3333-4444-5555-666666666666}", res["visualization_id"]);
        }

        [Fact]
        public void GetGlobalOptionSet_AndIsGlobalOptionSet_WorkCorrectly()
        {
            var response = new RetrieveAllOptionSetsResponse
            {
                Results = new ParameterCollection
                {
                    {
                        "OptionSetMetadata",
                        new OptionSetMetadataBase[]
                        {
                            new OptionSetMetadata { Name = "z_opt" },
                            new OptionSetMetadata { Name = "a_opt" }
                        }
                    }
                }
            };
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveAllOptionSetsRequest>())).Returns(response);

            var listJson = Action.GetGlobalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{}");
            Assert.Contains("\"a_opt\",\"z_opt\"", listJson);

            var isGlobalTrue = SimpleJson.DeserializeObject<Dictionary<string, object>>(
                Action.IsGlobalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"a_opt\"}"));
            Assert.Equal(true, isGlobalTrue["is_global"]);

            var isGlobalFalse = SimpleJson.DeserializeObject<Dictionary<string, object>>(
                Action.IsGlobalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"missing\"}"));
            Assert.Equal(false, isGlobalFalse["is_global"]);
        }

        [Fact]
        public void GetGlobalOptionSetValue_SortsValues_AndDoesNotCrashOnBooleanOptionSet()
        {
            var os = new OptionSetMetadata(new OptionMetadataCollection
            {
                new OptionMetadata(MakeLabel("Beta"), 2),
                new OptionMetadata(MakeLabel("Alpha"), 1)
            })
            { Name = "pl_global" };
            var boolOs = new BooleanOptionSetMetadata { Name = "pl_bool_global" };

            var response = new RetrieveAllOptionSetsResponse
            {
                Results = new ParameterCollection
                {
                    { "OptionSetMetadata", new OptionSetMetadataBase[] { os, boolOs } }
                }
            };
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveAllOptionSetsRequest>())).Returns(response);

            var json = Action.GetGlobalOptionSetValue(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"pl_global\"}");
            Assert.Contains("\"Name\":\" \"", json);
            Assert.True(json.IndexOf("Alpha", StringComparison.Ordinal) < json.IndexOf("Beta", StringComparison.Ordinal));

            // Regression: BooleanOptionSetMetadata must not throw InvalidCastException
            var boolJson = Action.GetGlobalOptionSetValue(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"pl_bool_global\"}");
            var parsed = SimpleJson.DeserializeObject<Dictionary<string, object>>(boolJson);
            Assert.Equal(true, parsed["ok"]);
        }

        [Fact]
        public void GetLocalOptionSet_AndValues_WorkAndGuardShortOptionSetName()
        {
            var picklist = new PicklistAttributeMetadata
            {
                LogicalName = "accountcategorycode",
                OptionSet = new OptionSetMetadata(new OptionMetadataCollection
                {
                    new OptionMetadata(MakeLabel("Standard"), 2),
                    new OptionMetadata(MakeLabel("Preferred"), 1)
                })
                { IsGlobal = false }
            };
            var globalPicklist = new PicklistAttributeMetadata
            {
                LogicalName = "global_ignored",
                OptionSet = new OptionSetMetadata { IsGlobal = true }
            };
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveEntityRequest>()))
                  .Returns(MakeEntityResponse("account", 1, new AttributeMetadata[] { picklist, globalPicklist }));

            var localList = Action.GetLocalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\"}");
            Assert.Contains("accountcategorycode", localList);
            Assert.DoesNotContain("global_ignored", localList);

            var valuesJson = Action.GetLocalOptionSetValue(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\",\"option_set_name\":\"account_accountcategorycode\"}");
            Assert.Contains("Preferred", valuesJson);
            Assert.Contains("Standard", valuesJson);

            // Regression: short or null option_set_name must not throw ArgumentOutOfRangeException
            var badJson = Action.GetLocalOptionSetValue(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\",\"option_set_name\":\"acc\"}");
            var badRes = SimpleJson.DeserializeObject<Dictionary<string, object>>(badJson);
            Assert.Equal(true, badRes["ok"]);
        }

        [Fact]
        public void GetLocalTwoOptionSet_AndValues_WorkAndGuardShortOptionSetName()
        {
            var boolAttr = new BooleanAttributeMetadata
            {
                LogicalName = "donotemail",
                OptionSet = new BooleanOptionSetMetadata(
                    new OptionMetadata(MakeLabel("Do Not Allow"), 1),
                    new OptionMetadata(MakeLabel("Allow"), 0))
                { IsGlobal = false }
            };
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveEntityRequest>()))
                  .Returns(MakeEntityResponse("contact", 2, new AttributeMetadata[] { boolAttr }));

            var list = Action.GetLocalTwoOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"contact\"}");
            Assert.Contains("donotemail", list);

            var values = Action.GetLocalTwoOptionSetValue(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"contact\",\"option_set_name\":\"contact_donotemail\"}");
            Assert.Contains("Do Not Allow", values);
            Assert.Contains("Allow", values);

            // Regression: null option_set_name must not throw
            var bad = SimpleJson.DeserializeObject<Dictionary<string, object>>(
                Action.GetLocalTwoOptionSetValue(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"contact\",\"option_set_name\":null}"));
            Assert.Equal(true, bad["ok"]);
        }

        [Fact]
        public void GetCharts_ReturnsChartsWithBracedUppercaseGuids()
        {
            var chartGuid = Guid.Parse("abcdef12-3456-7890-abcd-ef1234567890");
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveEntityRequest>()))
                  .Returns(MakeEntityResponse("account", 1));
            var chart = new Entity("savedqueryvisualization", chartGuid);
            chart["name"] = "New Accounts By Month";
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<QueryExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { chart }));

            var json = Action.GetCharts(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"entity_logical_name\":\"account\"}");
            Assert.Contains("New Accounts By Month", json);
            Assert.Contains("{ABCDEF12-3456-7890-ABCD-EF1234567890}", json);
        }

        [Fact]
        public void ParseLocalOptionSet_ParsesMultiUnderscoreEntityAndAttributeNames()
        {
            var allEntities = new RetrieveAllEntitiesResponse
            {
                Results = new ParameterCollection
                {
                    {
                        "EntityMetadata",
                        new[] { new EntityMetadata { LogicalName = "pl_custom" } }
                    }
                }
            };
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveAllEntitiesRequest>())).Returns(allEntities);
            _admin.Setup(s => s.Execute(It.Is<RetrieveEntityRequest>(r => r.LogicalName == "pl_custom")))
                  .Returns(MakeEntityResponse("pl_custom", 10001, new AttributeMetadata[] { new PicklistAttributeMetadata { LogicalName = "pl_status" } }));

            var json = Action.ParseLocalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"pl_custom_pl_status\"}");
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal("pl_custom", res["entity_logical_name"]);
            Assert.Equal("pl_status", res["option_set_name"]);
        }

        [Fact]
        public void UpsertDialog_CreatesNewForm_AndReturnsCreatedFormId()
        {
            var createdId = Guid.Parse("99999999-8888-7777-6666-555555555555");
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<FetchExpression>()))
                  .Returns(new EntityCollection());
            _admin.Setup(s => s.Create(It.IsAny<Entity>())).Returns(createdId);

            var payload = "{\"logical_name\":\"PL_MyDialog\",\"description\":\"My Dialog\",\"full_description\":\"Desc\",\"version\":\"1.0\",\"from_xml\":\"<form></form>\"}";
            var json = Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, payload);
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);

            Assert.Equal(true, res["ok"]);
            // Regression: must return the newly created FormId, NOT Guid.Empty
            Assert.Equal(createdId.ToString(), res["form_id"]);
            _admin.Verify(s => s.Create(It.Is<Entity>(e => (string)e["uniquename"] == "pl_mydialog")), Times.Once);
        }

        [Fact]
        public void UpsertDialog_UpdatesUnmanagedForm_AndRejectsManagedForm()
        {
            var existingId = Guid.Parse("77777777-6666-5555-4444-333333333333");
            var unmanaged = new Entity("systemform", existingId);
            unmanaged["formid"] = existingId;
            unmanaged["ismanaged"] = false;
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<FetchExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { unmanaged }));

            var payload = "{\"logical_name\":\"pl_existing\",\"description\":\"Updated\",\"full_description\":\"Desc\",\"from_xml\":\"<form></form>\"}";
            var json = Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, payload);
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal(existingId.ToString(), res["form_id"]);
            _admin.Verify(s => s.Update(It.IsAny<Entity>()), Times.Once);

            var managed = new Entity("systemform", existingId);
            managed["formid"] = existingId;
            managed["ismanaged"] = true;
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<FetchExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { managed }));

            Assert.Throws<InvalidPluginExecutionException>(() =>
                Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, payload));
        }

        [Fact]
        public void UpsertDialog_CreateOnly_RejectsExistingDialogWithoutUpdating_AndCreatesWhenUnique()
        {
            var existingId = Guid.Parse("77777777-6666-5555-4444-333333333333");
            var existingUnmanaged = new Entity("systemform", existingId);
            existingUnmanaged["formid"] = existingId;
            existingUnmanaged["ismanaged"] = false;
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<FetchExpression>()))
                  .Returns(new EntityCollection(new List<Entity> { existingUnmanaged }));

            var createOnlyPayload = "{\"logical_name\":\"pl_existing\",\"description\":\"Cloned\",\"full_description\":\"Desc\",\"from_xml\":\"<form></form>\",\"create_only\":true}";
            var ex = Assert.Throws<InvalidPluginExecutionException>(() =>
                Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, createOnlyPayload));
            Assert.Contains("pl_existing", ex.Message);
            _admin.Verify(s => s.Update(It.IsAny<Entity>()), Times.Never);
            _admin.Verify(s => s.Create(It.IsAny<Entity>()), Times.Never);

            // When no existing dialog matches, create_only succeeds via Create
            var newId = Guid.Parse("88888888-7777-6666-5555-444444444444");
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<FetchExpression>()))
                  .Returns(new EntityCollection());
            _admin.Setup(s => s.Create(It.IsAny<Entity>())).Returns(newId);

            var json = Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, createOnlyPayload);
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal(true, res["ok"]);
            Assert.Equal(newId.ToString(), res["form_id"]);
            _admin.Verify(s => s.Create(It.IsAny<Entity>()), Times.Once);
            _admin.Verify(s => s.Update(It.IsAny<Entity>()), Times.Never);
        }

        [Fact]
        public void UpsertDialog_ThrowsWhenLogicalNameMissing_AndEscapesFetchXml()
        {
            Assert.Throws<InvalidPluginExecutionException>(() =>
                Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"logical_name\":\"\"}"));

            string capturedFetch = null;
            _admin.Setup(s => s.RetrieveMultiple(It.IsAny<FetchExpression>()))
                  .Callback<QueryBase>(q => capturedFetch = ((FetchExpression)q).Query)
                  .Returns(new EntityCollection());
            _admin.Setup(s => s.Create(It.IsAny<Entity>())).Returns(Guid.NewGuid());

            Action.UpsertDialog(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"logical_name\":\"pl_a'b&c\",\"description\":\"D\",\"full_description\":\"\",\"from_xml\":\"<form/>\"}");
            Assert.Contains("pl_a'b&amp;c", capturedFetch);
        }

        [Fact]
        public void GetForm_AndGetLanguageCode_HandleOrgLanguageAndEmptyRowsSafely()
        {
            var formId = Guid.NewGuid();
            var formEntity = new Entity("systemform", formId);
            formEntity["formid"] = formId;
            formEntity["formxml"] = "<form></form>";
            formEntity["uniquename"] = "pl_dialog";
            formEntity["name"] = "My Dialog";
            formEntity["description"] = "Full Desc";

            var orgEntity = new Entity("organization", Guid.NewGuid());
            orgEntity["languagecode"] = 1066;

            _admin.Setup(s => s.RetrieveMultiple(It.Is<FetchExpression>(f => f.Query.Contains("systemform"))))
                  .Returns(new EntityCollection(new List<Entity> { formEntity }));
            _admin.Setup(s => s.RetrieveMultiple(It.Is<FetchExpression>(f => f.Query.Contains("organization"))))
                  .Returns(new EntityCollection(new List<Entity> { orgEntity }));

            var json = Action.GetForm(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, $"{{\"formid\":\"{formId}\"}}");
            var res = SimpleJson.DeserializeObject<Dictionary<string, object>>(json);
            Assert.Equal("<form></form>", res["formxml"]);
            Assert.Equal("pl_dialog", res["logicalname"]);
            Assert.Equal(1066L, Convert.ToInt64(res["languagecode"]));

            // Regression: empty organization result must fall back to 1033 without IndexOutOfRange
            _admin.Setup(s => s.RetrieveMultiple(It.Is<FetchExpression>(f => f.Query.Contains("organization"))))
                  .Returns(new EntityCollection());
            var langJson = Action.GetLanguageCode(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{}");
            var langRes = SimpleJson.DeserializeObject<Dictionary<string, object>>(langJson);
            Assert.Equal(1033L, Convert.ToInt64(langRes["languagecode"]));

            // Not-found form returns empty SystemForm without throwing
            _admin.Setup(s => s.RetrieveMultiple(It.Is<FetchExpression>(f => f.Query.Contains("systemform"))))
                  .Returns(new EntityCollection());
            var missingJson = Action.GetForm(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, $"{{\"formid\":\"{Guid.NewGuid()}\"}}");
            var missingRes = SimpleJson.DeserializeObject<Dictionary<string, object>>(missingJson);
            Assert.Equal(true, missingRes["ok"]);
            Assert.Null(missingRes["formxml"]);
        }

        [Fact]
        public void ParseLocalOptionSet_ReturnsEmptyStrings_WhenEmptyOrNotFound()
        {
            var emptyJson = Action.ParseLocalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"\"}");
            var emptyRes = SimpleJson.DeserializeObject<Dictionary<string, object>>(emptyJson);
            Assert.Equal(true, emptyRes["ok"]);
            Assert.Equal(string.Empty, emptyRes["entity_logical_name"]);
            Assert.Equal(string.Empty, emptyRes["option_set_name"]);

            var allEntities = new RetrieveAllEntitiesResponse
            {
                Results = new ParameterCollection { { "EntityMetadata", new[] { new EntityMetadata { LogicalName = "account" } } } }
            };
            _admin.Setup(s => s.Execute(It.IsAny<RetrieveAllEntitiesRequest>())).Returns(allEntities);
            _admin.Setup(s => s.Execute(It.Is<RetrieveEntityRequest>(r => r.LogicalName == "account")))
                  .Returns(MakeEntityResponse("account", 1, Array.Empty<AttributeMetadata>()));
            var notFoundJson = Action.ParseLocalOptionSet(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"option_set_name\":\"account_missingattr\"}");
            var notFoundRes = SimpleJson.DeserializeObject<Dictionary<string, object>>(notFoundJson);
            Assert.Equal(string.Empty, notFoundRes["entity_logical_name"]);
            Assert.Equal(string.Empty, notFoundRes["option_set_name"]);
        }

        [Fact]
        public void ParseManifestXml_HandlesStandardTypeGroupEnumDatasetAndInvalidXml()
        {
            // Empty, malformed, and missing <control>
            var empty = Action.ParseManifestXml("Fallback.Ctrl", "");
            Assert.Equal("Fallback.Ctrl", empty.name);
            Assert.Equal("standard", empty.control_type);

            var badXml = Action.ParseManifestXml("Bad.Ctrl", "<manifest><broken></manifest>");
            Assert.Equal("Bad.Ctrl", badXml.name);

            var noControl = Action.ParseManifestXml("NoCtrl", "<manifest><other/></manifest>");
            Assert.Equal("NoCtrl", noControl.name);

            // Rich standard manifest with type-group, bound, input, Enum, unnamed skipped nodes
            var stdXml = @"
<manifest>
  <control namespace=""Contoso"" constructor=""StarRating"" version=""1.0.0"" display-name-key=""Star Rating"" control-type=""standard"">
    <type-group name=""numbers""><type>Whole.None</type><type>Decimal</type><type>Whole.None</type></type-group>
    <type-group name=""""><type>Ignored</type></type-group>
    <property name="""" of-type=""SingleLine.Text"" />
    <property name=""ratingValue"" display-name-key=""Rating Value"" of-type-group=""numbers"" usage=""bound"" required=""true"" />
    <property name=""theme"" of-type=""Enum"" usage=""input"" required=""false"">
      <value name=""Gold"" display-name-key=""Gold Star"">gold</value>
      <value name=""Blue"">blue</value>
    </property>
    <property name=""maxStars"" of-type=""Whole.None"" />
  </control>
</manifest>";
            var parsed = Action.ParseManifestXml("", stdXml);
            Assert.Equal("Contoso.StarRating", parsed.name);
            Assert.Equal("Star Rating", parsed.display_name);
            Assert.Equal("standard", parsed.control_type);
            Assert.Equal(3, parsed.properties.Count);
            Assert.Equal(new[] { "Whole.None", "Decimal" }, parsed.properties[0].of_types);
            Assert.Equal("bound", parsed.properties[0].usage);
            Assert.True(parsed.properties[0].required);
            Assert.Equal(2, parsed.properties[1].enum_values.Count);
            Assert.Equal("Gold Star", parsed.properties[1].enum_values[0].Name);
            Assert.Equal("gold", parsed.properties[1].enum_values[0].Value);
            Assert.Equal("input", parsed.properties[2].usage);

            // Dataset manifest
            var dsXml = @"
<manifest>
  <control namespace=""Contoso"" constructor=""KanbanBoard"" control-type=""dataset"">
    <data-set name="""" />
    <data-set name=""sampleDataSet"" display-name-key=""Board Records"" />
  </control>
</manifest>";
            var dsParsed = Action.ParseManifestXml("Contoso.KanbanBoard", dsXml);
            Assert.Equal("dataset", dsParsed.control_type);
            Assert.Single(dsParsed.datasets);
            Assert.Equal("sampleDataSet", dsParsed.datasets[0].name);
            Assert.Equal("Board Records", dsParsed.datasets[0].display_name);
        }

        [Fact]
        public void GetCustomControls_FiltersByControlTypeAndDataType()
        {
            var e1 = new Entity("customcontrol", Guid.NewGuid());
            e1["name"] = "Contoso.StarRating";
            e1["manifest"] = @"<manifest><control namespace=""Contoso"" constructor=""StarRating"" display-name-key=""Star Rating""><property name=""val"" of-type=""Whole.None"" usage=""bound"" required=""true"" /></control></manifest>";
            e1["compatibledatatypes"] = "<compatibledatatypes><datatype>Whole.None</datatype></compatibledatatypes>";

            var e2 = new Entity("customcontrol", Guid.NewGuid());
            e2["name"] = "Contoso.Kanban";
            e2["manifest"] = @"<manifest><control namespace=""Contoso"" constructor=""Kanban"" control-type=""dataset""><data-set name=""items"" /></control></manifest>";

            var e3 = new Entity("customcontrol", Guid.NewGuid());
            e3["name"] = "Contoso.Widget";
            e3["manifest"] = @"<manifest><control namespace=""Contoso"" constructor=""Widget""><property name=""url"" of-type=""SingleLine.URL"" usage=""input"" /></control></manifest>";

            var eSkip = new Entity("customcontrol", Guid.NewGuid());
            eSkip["name"] = "";

            _admin.Setup(s => s.RetrieveMultiple(It.Is<QueryExpression>(q => q.EntityName == "customcontrol")))
                  .Returns(new EntityCollection(new List<Entity> { e1, e2, e3, eSkip }));

            // Unfiltered (blank json) returns all 3 named controls
            var allJson = Action.GetCustomControls(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "");
            Assert.Contains("Contoso.StarRating", allJson);
            Assert.Contains("Contoso.Kanban", allJson);
            Assert.Contains("Contoso.Widget", allJson);

            // Filter by control_type=dataset
            var dsJson = Action.GetCustomControls(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"control_type\":\"dataset\"}");
            Assert.Contains("Contoso.Kanban", dsJson);
            Assert.DoesNotContain("Contoso.StarRating", dsJson);

            // Filter by data_type=Whole.None
            var numJson = Action.GetCustomControls(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"control_type\":\"standard\",\"data_type\":\"Whole.None\"}");
            Assert.Contains("Contoso.StarRating", numJson);
            Assert.DoesNotContain("Contoso.Widget", numJson);
        }

        [Fact]
        public void GetCustomControlManifest_ReturnsParsedManifestOrNull()
        {
            var emptyJson = Action.GetCustomControlManifest(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "");
            var emptyRes = SimpleJson.DeserializeObject<Dictionary<string, object>>(emptyJson);
            Assert.Equal(true, emptyRes["ok"]);
            Assert.Null(emptyRes["manifest"]);

            var entity = new Entity("customcontrol", Guid.NewGuid());
            entity["name"] = "Contoso.StarRating";
            entity["manifest"] = @"<manifest><control namespace=""Contoso"" constructor=""StarRating""><property name=""val"" of-type=""Whole.None"" usage=""bound"" required=""true"" /></control></manifest>";
            _admin.Setup(s => s.RetrieveMultiple(It.Is<QueryExpression>(q => q.EntityName == "customcontrol")))
                  .Returns(new EntityCollection(new List<Entity> { entity }));

            var foundJson = Action.GetCustomControlManifest(_ctx.Object, _admin.Object, _user.Object, _tracing.Object, "{\"name\":\"Contoso.StarRating\"}");
            Assert.Contains("Contoso.StarRating", foundJson);
            Assert.Contains("rating", foundJson.ToLowerInvariant());
        }
    }
}
