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
               "Approvers":  "Contract Engineer - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "Expeditor  - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "LC - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "CDSR - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "C&P - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "VM - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "Legal - Ivanov Ivan Ivanovich"
         },
           {
               "Approvers":  "User Department - Ivanov Ivan Ivanovich "
         }

    ]
    oAppModel.setProperty("/Approvers",Approvers);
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

    });
});