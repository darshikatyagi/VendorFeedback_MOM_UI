sap.ui.define([
  "sap/ui/core/mvc/Controller"
], (Controller) => {
  "use strict";

  return Controller.extend("com.kpo.momui.kpovendorfeedbackmomui.controller.MoMHome", {
    onInit() {
      this.getOwnerComponent().getRouter()
        .getRoute("RouteMoMHome")
        .attachPatternMatched(this._onRouteMatched, this);
    },

    _onRouteMatched: async function (oEvent) {
      // Fetching Parameters passed

      //   let sPrNumber = oEvent.getParameter("arguments").prNumber?.replaceAll('_', '/');
      //   let sSoWNumber = oEvent.getParameter("arguments").SoWNumber?.replaceAll('_', '/');

      let oAppModel = this.getView().getModel("mMainModel");
      let Approvers = [
        {
          "Approvers": "Contract Engineer - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "Expeditor  - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "LC - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "CDSR - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "C&P - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "VM - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "Legal - Ivanov Ivan Ivanovich"
        },
        {
          "Approvers": "User Department - Ivanov Ivan Ivanovich "
        }

      ]
      oAppModel.setProperty("/Approvers", Approvers);
      //   oAppModel.setProperty("/PrNumMode", true)
      //   oAppModel.setProperty("/EditAccess", true)
      //   oAppModel.setProperty("/AttachmentsReference", []);
      //   oAppModel.setProperty("/AttachmentsoData", []);
      //   let statemodes = {};
      //   oAppModel.setProperty("State", statemodes);
      //   let sSoWNumberFromBTP;
      // if (sSoWNumber && sPrNumber) {
      //   this.getRouter().getTargets().display("TargetNotFoundPage");
      //   return;
      // }
      // -------------------------------------------------------------------------Start


      // ------------------------------------------------------------------------------------------------------------------------------e-End

      // if (!sSoWNumber || !sSoWNumberFromBTP) {
      //   this.getModel("appModel").setProperty("/", {
      //     items: []
      //   });
      // }

    },
   onSubmit: function () {
    var oView = this.getView();
    var oODataModel = oView.getModel(); // your default OData V4 model
    var oTable = oView.byId("Table1");

    // --- Meeting Date
    var oDate = oView.byId("idContradctDatePicker").getDateValue();
    if (!oDate) {
        sap.m.MessageBox.error("Please select meeting date.");
        return;
    }

    // --- Selected Approvers
    var aSelectedItems = oTable.getSelectedItems();
    if (!aSelectedItems.length) {
        sap.m.MessageToast.show("Please select at least one approver.");
        return;
    }

    // --- Map Approvers for deep insert
    var aApprovers = aSelectedItems.map(function (oItem) {
        return {
            approverName: oItem.getBindingContext("mMainModel").getObject().Approvers
        };
    });

    // --- Payload for MoM_Header
    var oPayload = {
        meetingDate: oDate,
        approvers: aApprovers
    };

    // --- Create MoM_Header
    oODataModel.create("/MoM_Header", oPayload, {
        success: function () {
            sap.m.MessageToast.show("MoM details saved successfully!");

            // --- Email payload
            var oEmailPayload = {
                to: "shobhittyagimit@gmail.com, pratham.kumar3008@gmail.com",
                subject: "New MOM",
                templetType: "MoMEmail"
            };

            // --- Call sendFeedbackEmail action (V4 syntax)
            oODataModel.callFunction("/sendFeedbackEmail", {
                method: "POST",
                urlParameters: oEmailPayload, 
                success: function () {
                    sap.m.MessageToast.show("Email sent successfully!");
                },
                error: function (err) {
                    sap.m.MessageBox.error("Error sending email");
                    console.error("sendFeedbackEmail Error:", err);
                }
            });
        },
        error: function (oError) {
            sap.m.MessageBox.error("Error saving MoM details");
            console.error("MoM_Header Create Error:", oError);
        }
    });
}







  });
});