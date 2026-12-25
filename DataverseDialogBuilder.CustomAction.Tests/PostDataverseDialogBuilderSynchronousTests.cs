using DataverseDialogBuilder.CustomAction;
using DataverseDialogBuilder.Shared;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Messages;
using Microsoft.Xrm.Sdk.Metadata;
using Moq;
using System;
using System.Collections.Generic;
using Xunit;

namespace DataverseDialogBuilder.CustomAction.Tests
{
    public class PostDataverseDialogBuilderSynchronousTests
    {
        private static (IServiceProvider provider, Mock<IPluginExecutionContext> ctxMock, Mock<IOrganizationService> adminMock) CreatePluginHarness(
            int stage = (int)StageEnum.PostOperation,
            string primaryEntity = "none",
            string messageName = "pl_DataverseDialogBuilder",
            int mode = (int)ExecutionModeEnum.Synchronous,
            string f = "GetObjectTypeCode",
            string input = "{\"entity_logical_name\":\"account\"}")
        {
            var ctxMock = new Mock<IPluginExecutionContext>();
            ctxMock.SetupGet(c => c.Stage).Returns(stage);
            ctxMock.SetupGet(c => c.PrimaryEntityName).Returns(primaryEntity);
            ctxMock.SetupGet(c => c.MessageName).Returns(messageName);
            ctxMock.SetupGet(c => c.Mode).Returns(mode);
            ctxMock.SetupGet(c => c.UserId).Returns(Guid.NewGuid());
            ctxMock.SetupGet(c => c.InitiatingUserId).Returns(Guid.NewGuid());
            ctxMock.SetupGet(c => c.OrganizationId).Returns(Guid.NewGuid());
            ctxMock.SetupGet(c => c.CorrelationId).Returns(Guid.NewGuid());
            ctxMock.SetupGet(c => c.BusinessUnitId).Returns(Guid.NewGuid());
            ctxMock.SetupGet(c => c.Depth).Returns(1);

            var inputParams = new ParameterCollection();
            if (f != null) inputParams["f"] = f;
            if (input != null) inputParams["input"] = input;
            var outputParams = new ParameterCollection { { "output", string.Empty } };
            ctxMock.SetupGet(c => c.InputParameters).Returns(inputParams);
            ctxMock.SetupGet(c => c.OutputParameters).Returns(outputParams);
            ctxMock.SetupGet(c => c.SharedVariables).Returns(new ParameterCollection());
            ctxMock.SetupGet(c => c.PreEntityImages).Returns(new EntityImageCollection());
            ctxMock.SetupGet(c => c.PostEntityImages).Returns(new EntityImageCollection());

            var adminMock = new Mock<IOrganizationService>();
            var userMock = new Mock<IOrganizationService>();
            var factoryMock = new Mock<IOrganizationServiceFactory>();
            factoryMock.Setup(x => x.CreateOrganizationService(null)).Returns(adminMock.Object);
            factoryMock.Setup(x => x.CreateOrganizationService(It.IsNotNull<Guid?>())).Returns(userMock.Object);

            var tracingMock = new Mock<ITracingService>();

            var providerMock = new Mock<IServiceProvider>();
            providerMock.Setup(p => p.GetService(typeof(IPluginExecutionContext))).Returns(ctxMock.Object);
            providerMock.Setup(p => p.GetService(typeof(IOrganizationServiceFactory))).Returns(factoryMock.Object);
            providerMock.Setup(p => p.GetService(typeof(ITracingService))).Returns(tracingMock.Object);

            return (providerMock.Object, ctxMock, adminMock);
        }

        [Fact]
        public void Execute_Throws_WhenStageIsNotPostOperation()
        {
            var (provider, _, _) = CreatePluginHarness(stage: (int)StageEnum.PreOperation);
            var plugin = new PostDataverseDialogBuilderSynchronous();
            var ex = Assert.Throws<InvalidPluginExecutionException>(() => plugin.Execute(provider));
            Assert.Contains("PostOperation", ex.Message);
        }

        [Theory]
        [InlineData("account")]
        [InlineData(null)]
        public void Execute_Throws_WhenPrimaryEntityIsInvalidOrNull(string entityName)
        {
            var (provider, _, _) = CreatePluginHarness(primaryEntity: entityName);
            var plugin = new PostDataverseDialogBuilderSynchronous();
            var ex = Assert.Throws<InvalidPluginExecutionException>(() => plugin.Execute(provider));
            Assert.Contains("PrimaryEntityName", ex.Message);
        }

        [Theory]
        [InlineData("Create")]
        [InlineData(null)]
        public void Execute_Throws_WhenMessageNameIsInvalidOrNull(string messageName)
        {
            var (provider, _, _) = CreatePluginHarness(messageName: messageName);
            var plugin = new PostDataverseDialogBuilderSynchronous();
            var ex = Assert.Throws<InvalidPluginExecutionException>(() => plugin.Execute(provider));
            Assert.Contains("MessageName", ex.Message);
        }

        [Fact]
        public void Execute_Throws_WhenModeIsNotSynchronous()
        {
            var (provider, _, _) = CreatePluginHarness(mode: (int)ExecutionModeEnum.Asynchronous);
            var plugin = new PostDataverseDialogBuilderSynchronous();
            var ex = Assert.Throws<InvalidPluginExecutionException>(() => plugin.Execute(provider));
            Assert.Contains("Synchronous", ex.Message);
        }

        [Fact]
        public void Execute_Throws_WhenFunctionParameterMissing()
        {
            var (provider, _, _) = CreatePluginHarness(f: null);
            var plugin = new PostDataverseDialogBuilderSynchronous();
            var ex = Assert.Throws<InvalidPluginExecutionException>(() => plugin.Execute(provider));
            Assert.Contains("Missing required fields", ex.Message);
        }

        [Fact]
        public void Execute_ReturnsOkFalse_WhenFunctionIsUnknown()
        {
            var (provider, ctxMock, _) = CreatePluginHarness(f: "UnknownFunction", input: "{}");
            var plugin = new PostDataverseDialogBuilderSynchronous();
            plugin.Execute(provider);

            var outputJson = ctxMock.Object.OutputParameters["output"] as string;
            var parsed = SimpleJson.DeserializeObject<Dictionary<string, object>>(outputJson);
            Assert.Equal(false, parsed["ok"]);
        }

        [Fact]
        public void Execute_DispatchesGetObjectTypeCode_AndWritesOutputParameter()
        {
            var (provider, ctxMock, adminMock) = CreatePluginHarness(
                f: "GetObjectTypeCode",
                input: "{\"entity_logical_name\":\"Account\"}");

            var metadata = new EntityMetadata { LogicalName = "account" };
            typeof(EntityMetadata).GetProperty("ObjectTypeCode").SetValue(metadata, 1);
            var response = new RetrieveEntityResponse
            {
                Results = new ParameterCollection { { "EntityMetadata", metadata } }
            };
            adminMock.Setup(s => s.Execute(It.Is<RetrieveEntityRequest>(r => r.LogicalName == "account")))
                     .Returns(response);

            var plugin = new PostDataverseDialogBuilderSynchronous();
            plugin.Execute(provider);

            var outputJson = ctxMock.Object.OutputParameters["output"] as string;
            var parsed = SimpleJson.DeserializeObject<Dictionary<string, object>>(outputJson);
            Assert.Equal(true, parsed["ok"]);
            Assert.Equal(1L, Convert.ToInt64(parsed["object_type_code"]));
        }
    }
}
