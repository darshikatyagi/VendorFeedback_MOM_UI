/*global QUnit*/

sap.ui.define([
	"com/kpo/momui/kpovendorfeedbackmomui/controller/MoMHome.controller"
], function (Controller) {
	"use strict";

	QUnit.module("MoMHome Controller");

	QUnit.test("I should test the MoMHome controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
