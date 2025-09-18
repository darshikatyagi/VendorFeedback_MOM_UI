sap.ui.define([
        "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",  "sap/ui/model/json/JSONModel"
], (Controller,UIComponent,JSONModel) => {
    "use strict";

  return Controller.extend("com.kpo.momui.kpovendorfeedbackmomui.controller.ListPage", {
        onInit() {
            // var oRouter = this.getRouter();
            // oRouter.getRoute("RouteOverviewListPage").attachMatched(this._onRouteMatched, this);
        },
        _onRouteMatched:function(oEvent){
            //this.getModel("appModel").setProperty("/Mode", "Edit");
        },
       onTableRowPress: function (oEvent) {
                debugger
                var oSelectedItem = oEvent.getSource();
                var oevaluationID = oSelectedItem.getBindingContext().getObject().vcfNumber;               
                    this.getOwnerComponent().getRouter().navTo("RouteMoMHome",{
                        "evaluationID":oevaluationID
                    });
                // this.getOwnerComponent().getModel("appModel").setProperty("/Mode", "Edit");
            }
        // getRouter: function () {
        //     return UIComponent.getRouterFor(this);
        // }
    });
});